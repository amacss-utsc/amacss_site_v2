import Link from "next/link"
import Logo from "@/components/svg/Logo"
import { colors } from "@/utilities/colors"
import styles from "./auth-logo.module.css"

export default function AuthLogo() {
  return (
    <Link href="/" aria-label="Back to AMACSS home" className="mx-auto block w-fit lg:scale-150">
      <Logo
        aria-hidden="true"
        fill={colors.gray["02"]}
        className={styles.reveal}
      />
    </Link>
  )
}
