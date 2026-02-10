import formidable from "formidable";
import fs from "fs";
import AdmZip from "adm-zip";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {

  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  const form = formidable({ multiples: false });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      return res.status(500).send("Upload error");
    }

    const file = files.file;
    const filePath = file.filepath;

    try {
      // Buka zip asli
      const zip = new AdmZip(filePath);

      // Buat zip baru (re-compress)
      const newZip = new AdmZip();

      zip.getEntries().forEach(entry => {
        if (!entry.isDirectory) {
          newZip.addFile(entry.entryName, entry.getData());
        }
      });

      const buffer = newZip.toBuffer();

      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=compressed.zip"
      );

      res.send(buffer);

    } catch (e) {
      res.status(500).send("Compression failed");
    }
  });
}
