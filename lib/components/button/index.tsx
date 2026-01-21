import { Button as ButtonPrimitive } from "@base-ui/react/button";
import clsx from "clsx";
import styles from "./index.module.css";

export function Button({ className, ...props }: ButtonPrimitive.Props) {
  return (
    <ButtonPrimitive {...props} className={clsx(styles["button"], className)} />
  );
}
