import React from "react"
import { Title } from "@/components/FrontPage/Title"
import { WhoWeAre } from "@/components/FrontPage/WhoWeAre"
import { Highlights } from "@/components/FrontPage/Highlights"
import { LearnMore } from "@/components/FrontPage/LearnMore"
import { PageWrapper } from "@/components/FrontPage/PageWrapper"

export default function Page() {
  return (
    <PageWrapper>
      <Title />
      <WhoWeAre />
      <Highlights />
      <LearnMore />
    </PageWrapper>
  )
}
