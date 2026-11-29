// @ts-nocheck
import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import { type ArticleAttachmentsProps } from './article-attachments.logic';
import './article-attachments.module.css';

export default function ArticleAttachments({ model: $v }: ArticleAttachmentsProps) {
  return (
    <>
      {($v.files || []).map((file) =>
        file.mime.startsWith('image/') ? (
          <figure className="spTextFigure2" key={file.id}>
            <Image className="spTextImage" src={file.url} alt={file.fileName} />
          </figure>
        ) : (
          <p className="spTextText3" key={file.id}>
            <Link className="spTextLink" href={file.url}>
              Скачать PDF: {file.fileName} ({(file.sizeBytes / 1024 / 1024).toFixed(1)} МБ)
            </Link>
          </p>
        ),
      )}
    </>
  );
}
