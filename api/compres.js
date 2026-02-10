const formidable = require("formidable");
const fs = require("fs");
const AdmZip = require("adm-zip");

module.exports = async (req, res) => {

  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  const form = new formidable.IncomingForm({
    multiples: false,
    keepExtensions: true
  });

  form.parse(req, (err, fields, files) => {

    if (err) {
      console.error(err);
      return res.status(500).send("Upload error");
    }

    const file = files.file;

    if (!file) {
      return res.status(400).send("No file uploaded");
    }

    const filePath = file.filepath || file.path;

    try {

      const zip = new AdmZip(filePath);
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

      return res.status(200).send(buffer);

    } catch (e) {
      console.error(e);
      return res.status(500).send("Compression failed");
    }

  });
};

module.exports.config = {
  api: {
    bodyParser: false
  }
};
