"use client";

import { deleteReport, saveReport } from "@/app/app/admin/client/[id]/actions";
import type { Report } from "@/lib/dashboard/client-data";
import { ActionButton, BTN, BTN_DANGER, BTN_PRIMARY, Modal } from "./forms";
import { ReportForm } from "./report-form";

export function NewReport({ clientId }: { clientId: string }) {
  return (
    <Modal trigger="Write report" triggerClass={BTN_PRIMARY} title="New report">
      {(close) => <ReportForm action={saveReport.bind(null, clientId)} onDone={close} />}
    </Modal>
  );
}

export function ReportControls({ clientId, report: r }: { clientId: string; report: Report }) {
  return (
    <span className="flex flex-wrap gap-2">
      <Modal trigger="Edit" triggerClass={BTN} title={`Edit ${r.title}`}>
        {(close) => <ReportForm action={saveReport.bind(null, clientId)} onDone={close} values={{ id: r.id, title: r.title, content: r.content, period_start: r.period_start, period_end: r.period_end }} />}
      </Modal>
      <ActionButton action={deleteReport.bind(null, r.id)} confirm="Delete this report?" className={BTN_DANGER} showResult={false}>
        Delete
      </ActionButton>
    </span>
  );
}
