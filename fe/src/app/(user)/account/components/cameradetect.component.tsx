/* eslint-disable @typescript-eslint/no-unused-vars */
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
const faceapi = {
    nets,
    TinyFaceDetectorOptions,
    detectAllFaces,
    resizeResults,
    matchDimensions,
    draw,
};


interface Props {
    video : HTMLVideoElement | null;
    canvas: HTMLCanvasElement;
    setWarning: (message: string) => void;
}


export default  function KYC_Step3({video,setWarning}: Props) {
    // const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [support, setsupport] = useState<boolean>(true);
    const [lastFaceDetected, setLastFaceDetected] = useState<number>(0);

    const recordErr = useRef<string>("");
    const userstop = useRef<boolean>(false);

    const loadModels = async () => {
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(
                "/face_models/tiny_face_detector"
            ),
            faceapi.nets.faceLandmark68TinyNet.loadFromUri(
                "/face_models/face_landmark_68_tiny"
            ),
        ]);      
    };

    useEffect(() => {
        loadModels();
    }, []);

    useEffect(() => {
        if (!video || !canvasRef.current) return;
        const canvas = canvasRef.current;


        const context = canvas.getContext("2d");
        const displaySize = { width: 500, height: 500 };
        faceapi.matchDimensions(canvas, displaySize);
        let isCancelled = false;
        const detectFace = async () => {
            if (!video || isCancelled) return;

            try {
                const detections = await faceapi
                    .detectAllFaces(
                        video,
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
                if (detections.length === 1 && support) {
                    faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
                    setLastFaceDetected(Date.now());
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
    }, [video]);

    return (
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
    );
}
