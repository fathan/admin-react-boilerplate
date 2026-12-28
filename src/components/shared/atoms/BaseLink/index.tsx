import { FC, ReactNode } from "react";
import { Link, LinkProps as ChakraLinkProps } from "@chakra-ui/react";
import { ExternalLink } from "lucide-react";

export interface BaseLinkProps extends ChakraLinkProps {
  href: string;
  children: ReactNode;
  external?: boolean;
  icon?: ReactNode; // icon optional
  iconPosition?: "left" | "right";
  variant?: "underline" | "plain";
  /** Kosong berarti mengikuti ukuran teks di sekitarnya. */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const BaseLink: FC<BaseLinkProps> = ({
  href,
  children,
  external = false,
  icon,
  iconPosition = "left",
  variant = "plain",
  size,
  className = "",
  ...rest
}) => {
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      variant={variant}
      textStyle={size}
      className={`inline-flex items-center space-x-1 text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-400 ${className}`}
      {...rest}
    >
      {icon && iconPosition === "left" && <span className="mr-1">{icon}</span>}
      <span>{children}</span>
      {icon && iconPosition === "right" && <span className="ml-1">{icon}</span>}
      {external && !icon && <ExternalLink className="w-3 h-3 ml-1 inline" />}
    </Link>
  );
};

export default BaseLink;