export const stages = [
  { title: "Changeover ticket", action: "Read the ticket", short: "CO-027 · REV 03", time: "06:20:05", flag: "Flush complete", desc: "The ticket records a completed flush. Its verification field does not identify a canonical valve or branch.", color: "#e9ddc9" },
  { title: "Valve event", action: "Trace the valve event", short: "VE-SC02-1202 · ROW 147", time: "06:18:42", flag: "Standby branch B", desc: "The approved crosswalk R07 maps alias V-BX17 to valve VB-217 on the standby branch.", color: "#596674" },
  { title: "Batch transfer", action: "Compare the transfer", short: "TR-4027 · REV 02", time: "06:31:08", flag: "Production branch A", desc: "The transfer identifies Branch A as the batch route. The corresponding verification record remains open.", color: "#4c3428" },
];

export const products = [
  { title:"Circuit Map", tag:"Equipment and aliases", body:"Normalize the names and revisions of lines, branches, and vessels. Find the equipment identity that applied on the day of the changeover.", cue:"V-BX17 → VB-217", className:"map" },
  { title:"Flush Reconciliation", tag:"First paid module", body:"Compare recorded flushes with the circuit that served the batch. Inspect the evidence behind every suggested path.", cue:"Standby B · Check recorded", className:"reconcile" },
  { title:"Batch Exceptions", tag:"Reviewer handoff", body:"Route contradictory evidence to a process reviewer. Assign a record request and keep the gap visible across shifts.", cue:"Branch A · Record requested", className:"exceptions" },
  { title:"Carryover Record", tag:"Reviewed export", body:"Publish the reviewed timeline, cited sources, and outstanding questions so the next reviewer can pick up the case.", cue:"Reviewed finding · Open request", className:"carryover" },
];

export const useCases = [
  { title:"Shared-circuit changeovers", detail:"When a completed ticket and the transfer point to different branches, identify the recorded check and locate the missing evidence.", action:"Follow the sample case", to:"#case" },
  { title:"Valve names across revisions", detail:"Resolve an old valve tag against the approved crosswalk for the date of the event.", action:"Inspect the crosswalk", to:"#evidence" },
  { title:"Reviewer handoffs", detail:"Carry a source request and its owner into the next review without losing the original finding.", action:"See the workbench", to:"#workbench" },
];

export const roles = [
  { title:"Quality operations", detail:"Select representative closed cases and agree how to judge branch accuracy and reviewer time.", action:"View the scorecard", to:"#scorecard" },
  { title:"Process quality analysts", detail:"Inspect the suggested path and open the equipment event before reviewing the finding.", action:"Open the workbench", to:"#workbench" },
  { title:"Batch records & controls", detail:"Confirm the applicable map revision, source clocks, and records the reviewer can use.", action:"See record readiness", to:"#readiness" },
];

export const faq = [
  ["Which records do we need for a pilot?", "Start with authorized tickets, batch sheets, valve-event exports and transfers, plus approved equipment topology and a way to align timestamps."],
  ["What happens when evidence is missing?", "The analyst can keep the case open, assign the record request and carry it into the review history and export."],
  ["Does the tool make disposition decisions?", "Authorized plant QA decides disposition. CoatingCircuit supports evidence review and supplies no purge instructions."],
  ["Are these records from a real coating line?", "The public workbench uses invented cases. Each sample and export carries the DEMO · SIMULATED DATA label."],
  ["How is the paid pilot scoped?", "Agree the circuits, record access, reviewer, baseline and scoring plan. The evaluation fee depends on the approved scope."],
];
