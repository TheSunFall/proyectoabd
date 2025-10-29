import Image from "next/image";

interface CardProps extends React.HTMLAttributes<HTMLAnchorElement> {
  img_url?: string;
  href?: string;
  children: React.ReactNode;
}

/**
 * @param img_url - url relativa de la imagen
 * @param href - url relativa a la que navegar al presionar
 */
export default function Card({ img_url, href, children, ...props }: CardProps) {
  const Parent = ({ children }: { children: React.ReactNode }) => {
    return href ? (
      <a
        href={href}
        className={`${props.className} p-6 flex gap-4 rounded-xl bg-primary-bg text-foreground-secondary shadow-xl outline outline-gray-800 ${href ? "hover:bg-primary-bg-hover hover:cursor-pointer" : "cursor-default"} `}
      >
        {children}
      </a>
    ) : (
      <div
        className={`p-6 flex gap-4 rounded-xl bg-primary-bg text-foreground-secondary shadow-xl outline outline-gray-800 ${href ? "hover:bg-primary-bg-hover hover:cursor-pointer" : "cursor-default"}`}
      >
        {children}
      </div>
    );
  };
  return (
    <Parent>
      {img_url ? (
        <Image
          src={img_url}
          alt="Especie"
          width={72}
          height={72}
          className="object-cover rounded-full self-center"
        />
      ) : (
        ""
      )}
      <div className="flex flex-row gap-4">{children}</div>
    </Parent>
  );
}
