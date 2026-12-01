/**
 * Knowledge Posts: photos that look AI-made or AI-edited are shown BLURRED to everyone except the owner (t173u:
 * "original photo me AI kiya hai use blur karo user ke liye, muje dikhna chahiye … bas meri Post par").
 *
 * - Keyed by the Google Drive file id, so the 30-minute knowledge sync (posts.json) never changes it. A photo that
 *   is not listed here stays clear — new posts from the sync are clear until someone adds their file id below.
 * - NotebookLM slides / infographics are never listed (kept clear on purpose), and Shoot is not affected at all.
 * - The owner (owner_emails, checked on the server with the is_owner RPC) sees every photo clear with a small
 *   "Blurred for users" tag, so the list can be checked from the phone.
 * - To un-blur a photo: delete its line. To blur another: add `'<drive file id>': '<reason>',`.
 *   Blurred photos cannot be opened full size or saved by users.
 */
export const POST_PHOTO_BLUR: Record<string, string> = {
  // #502 photo · file_000000009da471fdb312774ae4cc303f.png
  '1kWW5b-lP-0bt-6AAe_gRUTWJFgMhbiM8': "ChatGPT image (file_… export): front-squat photo redrawn by AI — over-smooth skin, AI-drawn angle lines",
  // #504 cover · IMG_20260921_175440.png
  '15pMGZ-NL0-zvt5gQr-6FFPrvG--BiMBC': "AI-edited: mural glow repainted and straight lines drawn over the body (compare the original camera shot DW709499)",
  // #504 photo · file_00000000e5b48211b888c201d0fff54e.png
  '1OeUyFjR-ModbGCwQl49kTOm6RnPCWizu': "ChatGPT image (file_… export): AI-redrawn straddle photo with glowing mural and drawn arrows",
  // #506 cover · file_000000004bf08211a9f523df5504b23b.png
  '1Sjd1NXM_gnaj1fAV4IJYFkzlFM0tr10W': "ChatGPT image (file_… export): AI re-render of the reverse-preacher triceps photo (post cover)",
  // #506 photo · 1792407070770.png
  '1YSNX5lKAcI-HSP9nHDimyDkozY4Ezmfj': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407076788.png
  '1_hqLKA4kt49dIamoxxWsZ5lmYj-j0f5o': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407077653.png
  '1GMTE6WJ9AHcx4KtZ59Tmb8YKcQMXEtUE': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407077967.png
  '152p06wmolMi0hDHCty5aZFcF-xnRH3KH': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407079351.png
  '1zLX9euLqsrwJA-V8L2qpX2VibC8kCiI9': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407081216.png
  '1CmkP2G1vi7e_ezZyHp7j_hFsBbkwzjfD': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407084834.png
  '15pEK54SXONrRxCpmnSXiC3XcsSkBVJo-': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407088027.png
  '1raFQW1ujRVzI4IO_JFgO9OkbnZWo5SNE': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407091028.png
  '1-IeWnTu50mZnITROjSNSJ2KYFYaFXxS2': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407092851.png
  '1xopysZYmiMqmX7aS1YxXLSN7v31Po2No': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407100137.png
  '1laCiReXDE_sStwhhnwaUQq7XaMe8XrdP': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407104292.png
  '1qCZqfwVlHCl1wjor-Ci0BK6QIyedJSRc': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407107269.png
  '10bjeXA6Fpf0dWqqkKIXpWyJdmYDViNzc': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407110836.png
  '1pXOyxI936JfKuOzJChROxv03wiScCphK': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407114301.png
  '1NJR0P2soclyt_6dnIsCaLlf86Y_zUq1J': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #506 photo · 1792407116002.png
  '1wsrNYaZXP_RX8IENZk5H__rhJ-DUid73': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame",
  // #512 cover · 1792407084834.png
  '1z3XeRnIRezpEXnpI_hvgPwyDgdR2ZrRY': "\"Dola AI\" watermark: AI-generated/edited reverse-preacher triceps frame (post cover)",
  // #528 cover · 512_Cover_Barbell_Pullover.jpg
  '1rrvKeKlPK05CsMsncK2CxuVq1Fw-TiFy': "AI-generated cover: CGI-look model (not Darshan), studio-perfect lighting",
  // #536 cover · 513_Cover_Flag_Riverfront.jpg
  '1x1WVcvpL5qouKsNb0kGjDJnD3F6NCjCI': "AI-generated cover: model doing a flag on a city riverfront that is not his (not Darshan)",
  // #538 cover · 514_Cover_Creative_Triceps.jpg
  '1ao0Ln5504VFZwSDR7onlQkQWQiXVQXV0': "AI-generated cover: CGI-look model at a preacher machine (not Darshan)",
  // #599 cover · grok_1795958569054.jpg
  '1bM4DNrHDW_MiF_wTrD2mGmyO6G4WBvWY': "Made with Grok (grok_… file): empty Jerai cage picture, AI-generated/edited — the logo text is garbled (post cover)",
}

export const postPhotoBlurred = (id: string | null | undefined) => !!id && Object.prototype.hasOwnProperty.call(POST_PHOTO_BLUR, id)
