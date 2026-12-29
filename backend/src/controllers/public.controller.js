import { Activity } from "../models/Activity.js";
import { TeamMember } from "../models/TeamMember.js";
import { Gallery } from "../models/Gallery.js";
import { Page } from "../models/Page.js";
import { Setting } from "../models/Setting.js";
import { Testimonial } from "../models/Testimonial.js";
import { ImpactStat } from "../models/ImpactStat.js";
import { Scheme } from "../models/Scheme.js";
import { PressRelease } from "../models/PressRelease.js";

export async function listActivities(req, res) {
  const activities = await Activity.find({ published: true }).sort({ order: 1 });
  res.status(200).json({ success: true, data: activities });
}

export async function listTeam(req, res) {
  const team = await TeamMember.find({ published: true }).sort({ order: 1 });
  res.status(200).json({ success: true, data: team });
}

export async function listGallery(req, res) {
  const gallery = await Gallery.find({ published: true }).sort({ order: 1 });
  res.status(200).json({ success: true, data: gallery });
}

export async function getPage(req, res) {
  const { slug } = req.params;
  const page = await Page.findOne({ slug });
  res.status(200).json({ success: true, data: page ?? null });
}

export async function getSettings(req, res) {
  const setting = await Setting.findOne({ key: "global" });
  res.status(200).json({
    success: true,
    data: {
      contact: setting?.contact ?? null,
      socials: setting?.socials ?? null,
      general: setting?.general ?? null,
    },
  });
}

export async function listTestimonials(req, res) {
  const items = await Testimonial.find({ published: true }).sort({ order: 1 });
  res.status(200).json({ success: true, data: items });
}

export async function listImpactStats(req, res) {
  const items = await ImpactStat.find({ published: true }).sort({ order: 1 });
  res.status(200).json({ success: true, data: items });
}

export async function listSchemes(req, res) {
  const items = await Scheme.find({ published: true }).sort({ order: 1 });
  res.status(200).json({ success: true, data: items });
}

export async function listPressReleases(req, res) {
  const items = await PressRelease.find({ published: true }).sort({ date: -1, order: 1 });
  res.status(200).json({ success: true, data: items });
}
