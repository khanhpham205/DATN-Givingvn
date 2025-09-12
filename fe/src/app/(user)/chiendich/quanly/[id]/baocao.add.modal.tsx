/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/react/style.css';
import '@blocknote/mantine/style.css';
import '@blocknote/core/fonts/inter.css';
import axios from 'axios';
interface Prop {
    ShowModel: boolean;
    setShowModel: (value: boolean) => void;
    id: string;
}
interface descfile {
    id: string;
    file: File;
}
export default function Baocao({ ShowModel, setShowModel, id }: Prop) {
    const [descfiles, setdescfiles] = useState<descfile[]>([]);
    const editor = useCreateBlockNote({
        uploadFile: async (file) => {
            console.log('uploadFile', file);
            const url = URL.createObjectURL(file);
            setdescfiles((prev) => [...prev, { id: url, file: file }]);
            return url;
        },
    });
    if (!ShowModel) return;

    const handleSubmit = async () => {
        const formdata = new FormData();
        const fileIDs: string[] = [];

        const content = editor.document;
        formdata.append('desc', JSON.stringify(content));
        content
            .filter((e) => ['image', 'file', 'audio', 'video'].includes(e.type))
            .map((e) => {
                const index = descfiles.findIndex(
                    (f) => f.id == (e as any).props.url,
                );
                if (index >= 0) {
                    formdata.append('file', descfiles[index].file);
                    fileIDs.push((e as any).props.url);
                }
            });

        formdata.append('fileID', JSON.stringify(fileIDs));
        try {
            const res = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/chiendich/baocao/${id}`,
                formdata,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('JWT')}`,
                    },
                },
            );
            // console.log('res', res);
            switch (res.data.success) {
                case true:
                    toast.success('Báo cáo chiến dịch thành công');
                    setShowModel(false);
                    break;
                case false:
                    toast.error(
                        res.data.message || 'Báo cáo chiến dịch thất bại',
                    );
                    break;
                default:
                    toast.error('Báo cáo chiến dịch thất bại');
                    break;
            }
        } catch (error) {
            toast.error('Báo cáo chiến dịch thất bại');
        }
    };

    if (!ShowModel) return;
    return (
        <>
            <Modal
                show={ShowModel}
                onHide={() => setShowModel(false)}
                size="lg"
                backdrop="static"
                centered
            >
                <Modal.Header closeButton>
                    <Modal.Title>Báo cáo chiến dịch</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {editor && (
                        <BlockNoteView
                            className="text-white"
                            theme="dark"
                            editor={editor}
                        />
                    )}
                </Modal.Body>

                <Modal.Footer>
                    <Button>Đóng</Button>
                    <Button onClick={handleSubmit}>Báo cáo</Button>
                </Modal.Footer>
            </Modal>
        </>
    );
}
