import { projects } from "@/content/projects";
import { WorkGallery } from "./work-gallery";

export function Work() {
  if (projects.length === 0) return null;
  return <WorkGallery projects={projects} />;
}
