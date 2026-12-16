"use client";

import { useRef } from "react";
import { PlayIcon, CloseIcon } from "./icons";

export default function VideoDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const open = () => {
    dialog.current?.showModal();
    video.current?.play().catch(() => {});
  };
  const close = () => {
    video.current?.pause();
    dialog.current?.close();
  };

  return (
    <>
      <button type="button" className="btn btn--quiet" onClick={open} aria-haspopup="dialog">
        <PlayIcon />
        Ver el video (45 s)
      </button>
      <dialog
        ref={dialog}
        className="video-dialog"
        aria-label="Video: Bengala para equipos de telemercadeo"
        onClose={() => video.current?.pause()}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      >
        <video ref={video} controls playsInline preload="none" poster="/video/bengala-telemercadeo-poster.webp" width={1280} height={720}>
          <source src="/video/bengala-telemercadeo.mp4" type="video/mp4" />
        </video>
        <div className="video-dialog__bar">
          <p>Bengala para equipos de telemercadeo</p>
          <button type="button" className="btn btn--quiet btn--sm" onClick={close}>
            <CloseIcon />
            Cerrar
          </button>
        </div>
      </dialog>
    </>
  );
}
