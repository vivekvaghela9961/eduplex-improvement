import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import LandingPage from "./_landing/LandingPage";

export const metadata = {
  title: "Eduplex – AI-Powered Learning Platform",
  description:
    "Create courses with AI, explore knowledge, and grow without limits. The future of personalized learning is here.",
};

export default async function Home() {
  const { userId } = await auth();
  if (userId) {
    redirect("/workspace");
  }
  return <LandingPage />;
}
