import Link from "next/link";

export default function NotFound() {
  return (
    <div className="w-full h-full bg-[url(/bg.jpg)]">
      <div className="flex w-full h-full backdrop-brightness-50 backdrop-blur-xs">
        <div className="m-auto flex flex-col gap-4">
          <h1 className="text-2xl">No se ha encontrado la página</h1>
          <p>Intente verificar la dirección URL</p>
          <button
            type="button"
            className="rounded-md px-4 py-2 text-white shadow-sm bg-teal-800 hover:bg-teal-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            <Link href="/">Regresar al inicio</Link>
          </button>
        </div>
      </div>
    </div>
  );
}
