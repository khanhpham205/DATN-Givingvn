/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "react-bootstrap";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ToggleButton from "@mui/material/ToggleButton";
import { useRouter } from "next/navigation";

import {
    nets,
    TinyFaceDetectorOptions,
    detectAllFaces,
    resizeResults,
    matchDimensions,
    draw,
} from "face-api.js";

import { toast } from "react-toastify";

const faceapi = {
    nets,
    TinyFaceDetectorOptions,
    detectAllFaces,
    resizeResults,
    matchDimensions,
    draw,
};

export default function KYC_Step3(prop: KYC_Step_Props) {
    const router = useRouter();
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    
    const mediaRecord = useRef<MediaRecorder>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

    const [camIsOpen, setCamIsOpen] = useState<boolean>(false);
    const [IsRecording, setIsRecording] = useState<boolean>(false);
    
    const [support, setsupport] = useState<boolean>(true);
    const [warning, setWarning] = useState<string>("");
    const recordErr = useRef<string>("");
    const userstop = useRef<boolean>(false);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 500 },
                    height: { ideal: 500 },
                    facingMode: "user",
                },
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
                setCamIsOpen(true);
                setCameraStream(stream);
            }
        } catch (err) {
            console.error("🚫 Không thể truy cập camera:", err);
        }
    };

    const startRecording = () => {
        if(!camIsOpen) startCamera()
        if (!videoRef.current) return;
        const stream = videoRef.current.srcObject as MediaStream;
        if (!stream) return;
        const chunks: Blob[] = [];        

        userstop.current = false;
        recordErr.current = "";

        setTimeout(stopRecording, 5000);
        // setWarning("");
        setIsRecording(true);

        const recorder = new MediaRecorder(stream, {
            mimeType: "video/webm",
            videoBitsPerSecond: 2500000,
        });
        recorder.ondataavailable = e => {
            if (e.data.size > 0) {
                chunks.push(e.data);
            }
        };

        recorder.onstop=async()=>{
            if (!!recordErr.current || userstop.current) {
                chunks.length=0;
                mediaRecord.current = null
                return;
            }

            if(!!chunks){
                const blob = new Blob(chunks, { type: "video/webm" });
                const form = new FormData();
                form.append("video", blob, "recorded_video.webm");

                const fe = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/user/userkyc3`,
                    {
                        method: "POST",
                        headers: {
                            authorization: `Bearer ${localStorage.getItem("JWT")}`,
                        },
                        body: form,
                    }
                );

                switch (fe.status) {
                    case 200:
                        stopRecording();
                        prop.check();
                        router.push("/account");
                        break;
                    case 405:
                        recordErr.current = "Phát hiện deepface";
                        toast.warning('Phát hiện deepface')
                        break;
                    case 402:
                        recordErr.current = "Thông tin CCCD đã được sử dụng";
                        toast.warning('Thông tin CCCD đã được sử dụng')
                        break;
                    default:
                        console.log(123);
                        mediaRecord.current=null;
                        setWarning("xác thực thất bại");
                        startRecording();
                        break;
                }
            }
            chunks.length = 0;
        }
        mediaRecord.current = recorder;
        recorder.start();
    };

    const stopRecording = async() => {
        if (!camIsOpen) {
            console.warn("Vui lòng mở camera trước tiên!!");
            return;
        }
        mediaRecord.current?.stop()
        setIsRecording(false);      
    };

    useEffect(() => {
        (async () => {
            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(
                    "/face_models/tiny_face_detector"
                ),
                faceapi.nets.faceLandmark68TinyNet.loadFromUri(
                    "/face_models/face_landmark_68_tiny"
                ),
            ]);
        })()
        startCamera()
    },[]);

    useEffect(() => {
        if (!camIsOpen || !videoRef.current || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");
        const displaySize = { width: 500, height: 500 };
        faceapi.matchDimensions(canvas, displaySize);
        let isCancelled = false;
        
        const detectFace = async () => {
            if (!videoRef.current || isCancelled) return;

            try {
                const detections = await faceapi
                    .detectAllFaces(
                        videoRef.current,
                        new faceapi.TinyFaceDetectorOptions({ inputSize: 160 })
                    )
                    .withFaceLandmarks(true);

                if (isCancelled) return;

                // Xóa canvas trước khi vẽ lại
                context?.clearRect(0, 0, canvas.width, canvas.height);
                const resizedDetections = faceapi.resizeResults(
                    detections,
                    displaySize
                );
                if(!support){
                    setWarning("");
                }else if (detections.length === 1) {
                    faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
                    setWarning("");
                } else if (detections.length > 1) {
                    setWarning(
                        "⚠️ Phát hiện nhiều người - chỉ chấp nhận 1 khuôn mặt!"
                    );
                } else {
                    setWarning("⚠️ Không phát hiện khuôn mặt");
                }
            } catch (error) {
                console.error("Lỗi phát hiện khuôn mặt:", error);
            }

            if (!isCancelled) {
                setTimeout(detectFace, 200);
            }
        };
        detectFace();
        return () => {
            isCancelled = true;
        };
    }, [camIsOpen, support]);

    useEffect(() => {
        return () => {
            if (cameraStream) {
                cameraStream.getTracks().forEach((track) => track.stop());
            }
        };
    }, [cameraStream]);

    return (
        <div className="KYC_tab KYC_vid fullcol flex flex-col items-center align-center p-2 ">
            <div
                className="KYC_vid_camerabox relative flex"
                style={{ width: 500, height: 500 }}
            >
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    width="500"
                    height="500"
                    className="bg-gray-700 h-full rounded-xl"
                    style={{
                        objectFit: "cover",
                        transform: "scaleX(-1)",
                    }}
                />
                <canvas
                    ref={canvasRef}
                    width="500"
                    height="500"
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        transform: "scaleX(-1)",
                    }}
                />
                <ToggleButton
                    style={{
                        position: "absolute",
                        right: "10px",
                        top: "10px",
                    }}
                    value="check"
                    selected={!support}
                    onChange={() => setsupport((a) => !a)}
                    sx={{
                        color: support ? "white" : "primary.main",
                        backgroundColor: support
                            ? "primary.main"
                            : "transparent",
                        "&:hover": {
                            backgroundColor: support
                                ? "primary.dark"
                                : "action.hover",
                        },
                    }}
                >
                    <VisibilityIcon />
                </ToggleButton>
            </div>

            {warning && 
                <p className="
                    px-2 py-1 rounded w-[500] mt-1 text-center font-bold
                    bg-yellow-500
                    ">{warning}</p>
            }
            {recordErr.current && 
                <p className="
                    px-2 py-1 rounded w-[500] mt-1 text-center font-bold text-white
                    bg-rose-600
                    ">{recordErr.current}</p>
            }

            <div className="w-[500] flex justify-between mt-1">
                <Button className="m-0" onClick={() => {prop.move(1)}} variant="secondary">
                    Trở về
                </Button>
                <Button
                    className="m-0"
                    onClick={!IsRecording ? startRecording : () => {
                            userstop.current = true;
                            recordErr.current = "Dừng quay video";
                            stopRecording();
                        }
                    }
                > {!IsRecording ? "▶️ Bắt đầu" : "⏹️ Dừng lại"} </Button>
            </div>
        </div>
    );
}
