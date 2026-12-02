import { NextResponse } from "next/server"
import { getPayload } from "payload"
import config from "@payload-config"
import { GitHubClient } from "@/utilities/github"

import {
  readUploadForm,
  safeUploadName,
  validSeminarPath,
} from "@/utilities/uploadValidation"

type ParsedForm = {
  department: string
  courseCode: string
  year: string
  semester: string
  files: File[]
}

async function requireAuthenticatedUsersCollection(
  req: Request,
): Promise<{ success: true } | { success: false; error: NextResponse }> {
  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: req.headers })

    if (!user) {
      return {
        success: false,
        error: NextResponse.json(
          { error: "Sign in to Payload before uploading." },
          { status: 401 },
        ),
      }
    }

    if (user.collection !== "users") {
      return {
        success: false,
        error: NextResponse.json(
          { error: "You don’t have permission to upload seminar files." },
          { status: 403 },
        ),
      }
    }

    return { success: true }
  } catch (error) {
    console.error("Review seminar upload authentication failed", error)
    return {
      success: false,
      error: NextResponse.json(
        { error: "Couldn't verify your Payload session. Try again." },
        { status: 503 },
      ),
    }
  }
}

async function parseAndValidate(
  req: Request,
): Promise<
  { success: true; data: ParsedForm } | { success: false; error: NextResponse }
> {
  const contentType = req.headers.get("content-type")
  if (!contentType?.includes("multipart/form-data")) {
    return {
      success: false,
      error: NextResponse.json(
        { error: "Choose files and submit the upload form." },
        { status: 400 },
      ),
    }
  }

  let formData: FormData
  try {
    formData = await readUploadForm(req)
  } catch {
    return {
      success: false,
      error: NextResponse.json(
        { error: "Use a valid upload under 4 MB." },
        { status: 400 },
      ),
    }
  }

  const department = formData.get("department")?.toString().toLowerCase()
  const courseCode = formData.get("courseCode")?.toString().toLowerCase()
  const year = formData.get("year")?.toString()
  const semester = formData.get("semester")?.toString().toLowerCase()

  if (
    !department ||
    !courseCode ||
    !year ||
    !semester ||
    !validSeminarPath(department, courseCode, year, semester)
  ) {
    return {
      success: false,
      error: NextResponse.json(
        {
          error: "Check the department, course code, year, and semester.",
        },
        { status: 400 },
      ),
    }
  }

  const files: File[] = []
  for (const [key, value] of formData.entries()) {
    if (key === "files" && value instanceof File) {
      files.push(value)
    }
  }

  if (
    files.length === 0 ||
    files.length > 10 ||
    new Set(files.map((f) => f.name)).size !== files.length ||
    files.some(
      (f) =>
        !f.size ||
        !safeUploadName(f.name) ||
        !/\.(pdf|md|txt|png|jpe?g|webp)$/i.test(f.name),
    )
  ) {
    return {
      success: false,
      error: NextResponse.json(
        {
          error:
            "Upload 1–10 PDF, Markdown, text, or image files with unique safe filenames",
        },
        { status: 400 },
      ),
    }
  }

  return {
    success: true,
    data: { department, courseCode, year, semester, files },
  }
}

export async function POST(req: Request) {
  const authResult = await requireAuthenticatedUsersCollection(req)
  if (!authResult.success) {
    if (authResult.error.status < 500) {
      console.warn("Review seminar upload denied", {
        status: authResult.error.status,
      })
    }
    return authResult.error
  }

  // 2. Parse & validate
  const parsed = await parseAndValidate(req)
  if (!parsed.success) {
    console.warn("Review seminar upload validation failed")
    return parsed.error
  }
  const { department, courseCode, year, semester, files } = parsed.data

  // 3. GitHub operations
  const folder = `${department}/${courseCode}/${year}/${semester}`
  const branchName = `upload/${department}-${courseCode}-${semester}-${year}-${Date.now()}`

  try {
    const gh = new GitHubClient(
      process.env.RS_GITHUB_TOKEN!,
      process.env.GITHUB_REPO_OWNER!,
      process.env.GITHUB_REPO_NAME!,
    )

    const commitSha = await gh.createBranch(branchName)
    await gh.commitFiles(branchName, commitSha, folder, files)
    const prUrl = await gh.openPR(
      branchName,
      `[Upload] ${department.toUpperCase()} ${courseCode.toUpperCase()} — ${semester.charAt(0).toUpperCase() + semester.slice(1)} ${year}`,
      `Uploaded ${files.length} file(s) to \`${folder}/\``,
    )

    return NextResponse.json({ success: true, prUrl }, { status: 201 })
  } catch (error) {
    console.error("Review seminar upload error:", error)
    return NextResponse.json(
      { error: "Couldn't create the GitHub pull request. Try again." },
      { status: 500 },
    )
  }
}
