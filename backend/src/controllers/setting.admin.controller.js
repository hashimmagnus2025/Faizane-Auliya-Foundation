import { Setting } from "../models/Setting.js";

export async function getAdmin(req, res) {
  const setting = await Setting.findOne({ key: "global" });
  res.status(200).json({ success: true, data: setting ?? { key: "global", contact: {}, socials: null } });
}

export async function update(req, res) {
  const updates = { contact: req.body.contact };
  if (req.body.socials !== undefined) updates.socials = req.body.socials;
  if (req.body.general !== undefined) updates.general = req.body.general;
  if (req.body.whatsapp !== undefined) updates.whatsapp = req.body.whatsapp;
  const setting = await Setting.findOneAndUpdate(
    { key: "global" },
    { $set: updates },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );
  res.status(200).json({ success: true, message: "Settings updated.", data: setting });
}
