import { useEffect, useState } from "react";
import { useCreateBlockNote } from "@blocknote/react";

interface Prop {
  content: any;
}

export default function Blocknotereader({ content }: Prop) {
  const editor = useCreateBlockNote();
  const [html, setHtml] = useState<string>("Đang tải nội dung...");

  useEffect(() => {
    if (!editor || !content) return;

    const renderHTML = async () => {
      try {
        const parsed = JSON.parse(content);
        const htmlContent = await editor.blocksToHTMLLossy(parsed);
        setHtml(htmlContent);
      } catch (err) {
        console.error("Lỗi khi render BlockNote:", err);
        setHtml("<p>Lỗi khi hiển thị nội dung</p>");
      }
    };

    renderHTML();
  }, [editor, content]);

  return (
    <div
      dangerouslySetInnerHTML={{ __html: html }}
      className="col-span-11 blocknote"
    />
  );
}
