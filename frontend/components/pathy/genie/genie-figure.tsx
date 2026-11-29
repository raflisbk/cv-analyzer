import Image from "next/image";
import { pathyPoseSrc, type PathyPose } from "@/lib/pathy/pose";
import styles from "./genie.module.css";

export default function GenieFigure({ pose }: { pose: PathyPose }) {
  return (
    <span className={styles.figure}>
      <Image
        key={pose}
        className={styles.pose}
        src={pathyPoseSrc(pose)}
        alt=""
        width={112}
        height={112}
        unoptimized
        data-pose={pose}
      />
    </span>
  );
}
