import type { SVGProps } from "react";

export type DatabaseOutline24Props = SVGProps<SVGSVGElement> & {
  strokeWidth?: number | string;
  corners?: "round" | "square";
};

export function DatabaseOutline24({
  strokeWidth = 2,
  corners = "square",
  ...props
}: DatabaseOutline24Props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" {...props}><path d="m3,5v14c0,1.7,4,3,9,3s9-1.3,9-3V5" fill="none" stroke="currentColor" strokeMiterlimit="10" strokeWidth={strokeWidth} data-cap="butt" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "butt"}></path><ellipse cx="12" cy="5" rx="9" ry="3" fill="none" stroke="currentColor" strokeMiterlimit="10" strokeWidth={strokeWidth} data-color="color-2" strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></ellipse><path d="m21,12c0,1.7-4,3-9,3s-9-1.3-9-3" fill="none" stroke="currentColor" strokeMiterlimit="10" strokeWidth={strokeWidth} strokeLinejoin={corners === "round" ? "round" : "miter"} strokeLinecap={corners === "round" ? "round" : "square"}></path></svg>
  );
}
