import api from "@/lib/axios"

function upload(path: string, file: File) {
  const formData = new FormData()
  formData.append("file", file)
  return api.post<string, string>(path, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })
}

export const fileService = {
  upload: (file: File) => upload("/api/common/file/upload", file),
  uploadCompetitionCover: (file: File, competitionId?: number) =>
    upload("/api/common/file/competition-cover" + (competitionId ? "?competitionId=" + competitionId : ""), file),
}
