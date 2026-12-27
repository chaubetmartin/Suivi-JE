// Conversion entre le contenu d'une fiche (objets) et le texte que les membres modifient.

const lines = (text) => text.split("\n").map((l) => l.trim()).filter(Boolean);

export const listToText = (list = []) => list.join("\n");
export const textToList = lines;

export const paragraphsToText = (list = []) => list.join("\n\n");
export const textToParagraphs = (text) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

// Missions : une ligne par mission, « - » devant une sous-mission, .
function missionLines(mission) {
  if (typeof mission === "string") return [mission];
  return [mission.t, ...(mission.sous || []).map((s) => "- " + s)];
}

export function missionsToText(missions = []) {
  return missions.flatMap((m, i) => {
    if (!m.titre) return missionLines(m);
    // Une ligne « # » seule referme le groupe quand une mission isolée suit.
    const closing = missions[i + 1] && !missions[i + 1].titre ? ["#"] : [];
    return ["# " + m.titre, ...m.missions.flatMap(missionLines), ...closing];
  }).join("\n");
}

export function textToMissions(text) {
  const result = [];
  let group = null;
  let last = null;
  for (const line of lines(text)) {
    if (line === "#") {
      group = null;
      last = null;
    } else if (line.startsWith("# ")) {
      group = { titre: line.slice(2).trim(), missions: [] };
      result.push(group);
      last = null;
    } else if (line.startsWith("- ") && last) {
      const sous = line.slice(2).trim();
      if (typeof last.ref === "string") {
        last.container[last.index] = { t: last.ref, sous: [sous] };
        last.ref = last.container[last.index];
      } else {
        last.ref.sous.push(sous);
      }
    } else {
      const container = group ? group.missions : result;
      container.push(line.replace(/^- /, ""));
      last = { container, index: container.length - 1, ref: container[container.length - 1] };
    }
  }
  return result;
}

// Présentation d'un pôle : un résumé, puis des sections « # Titre » suivies d'un point par ligne.
export function presentationToText(presentation) {
  if (!presentation) return "";
  const sections = presentation.sections.map((s) => `# ${s.titre}\n${s.points.join("\n")}`);
  return [presentation.resume, ...sections].join("\n\n");
}

export function textToPresentation(text) {
  const [first, ...rest] = text.split(/\n\s*(?=# )/);
  const startsWithSection = first.trim().startsWith("# ");
  const blocks = startsWithSection ? [first, ...rest] : rest;
  const resume = startsWithSection ? "" : first.trim();
  const sections = blocks.map((block) => {
    const [title, ...points] = lines(block);
    return { titre: title.replace(/^# /, ""), points };
  });
  return { resume, sections };
}
