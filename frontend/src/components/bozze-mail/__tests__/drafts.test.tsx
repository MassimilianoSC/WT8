import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

import type { AssignDraftDTO } from "@/lib/contract";
import { DraftCard } from "@/components/bozze-mail/draft-card";
import { draftAsText, gmailComposeUrl } from "@/components/bozze-mail/drafts-source";
import { AssignDialog } from "@/components/scheda/assign-dialog";
import { ConfigNav } from "@/components/layout/config-nav";
import { MOCK_DETAIL } from "@/components/scheda/mock-template";

vi.mock("next/navigation", () => ({ usePathname: () => "/pratiche" }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const DRAFT: AssignDraftDTO = {
  id: "0123456789abcdef01234567",
  createdAt: "2026-12-11T09:30:00.000Z",
  practiceId: "aaaaaaaaaaaaaaaaaaaaaaaa",
  revision: 2,
  codiceSito: "MI001",
  nomeSito: "Milano Centro",
  gestore: "INWIT",
  actorId: "bbbbbbbbbbbbbbbbbbbbbbbb",
  actorName: "Mario Rossi",
  groups: ["UT_PE"],
  note: "Urgente",
  recipients: [
    { name: "Ugo", email: "ugo@hqe.it", groups: "UT/PE", perConoscenza: false },
    { name: "Pia", email: "pia@hqe.it", groups: "UT/PE", perConoscenza: false },
    { name: "Dario", email: "dario@hqe.it", groups: "UT/PE", perConoscenza: true },
  ],
  subject: "Pratica MI001 assegnata a UT/PE",
  body: "Ciao,\n\nMario Rossi ha assegnato a UT/PE la pratica MI001 – Milano Centro (INWIT).\n\nNota: Urgente & più\n\nApri la pratica: https://wt8/pratiche/aaa",
  link: "https://wt8/pratiche/aaa",
  status: "DA_INVIARE",
  closedAt: null,
  closedByName: null,
  recipientsChanged: null,
  textChanged: null,
  comment: null,
  canClose: true,
};

describe("Gmail and copy", () => {
  it("opens Gmail with To, Cc (per conoscenza), subject and body, percent-encoded", () => {
    const url = new URL(gmailComposeUrl(DRAFT));
    expect(url.origin + url.pathname).toBe("https://mail.google.com/mail/");
    expect(url.searchParams.get("view")).toBe("cm");
    expect(url.searchParams.get("to")).toBe("ugo@hqe.it,pia@hqe.it");
    expect(url.searchParams.get("cc")).toBe("dario@hqe.it");
    expect(url.searchParams.get("su")).toBe(DRAFT.subject);
    expect(url.searchParams.get("body")).toBe(DRAFT.body);
    // Never "+" for spaces: Gmail would keep them.
    expect(gmailComposeUrl(DRAFT)).not.toContain("+");
  });

  it("no Cc when nobody is per conoscenza", () => {
    const d = { ...DRAFT, recipients: DRAFT.recipients.slice(0, 1) };
    expect(new URL(gmailComposeUrl(d)).searchParams.has("cc")).toBe(false);
    expect(draftAsText(d)).toBe(`A: ugo@hqe.it\nOggetto: ${DRAFT.subject}\n\n${DRAFT.body}`);
  });
});

describe("DraftCard", () => {
  it("shows To, Cc and the text, and saves the outcome", async () => {
    const saved = { ...DRAFT, status: "INVIATA" as const, recipientsChanged: true, textChanged: false, comment: "mancava AIE", closedAt: "2026-12-11T10:00:00.000Z", closedByName: "Mario Rossi" };
    const fetchMock = vi.fn(async () => json(saved));
    vi.stubGlobal("fetch", fetchMock);
    const onChange = vi.fn();
    render(<DraftCard draft={DRAFT} onChange={onChange} />);

    expect(screen.getByTestId("draft-to")).toHaveTextContent("Ugo <ugo@hqe.it>, Pia <pia@hqe.it>");
    expect(screen.getByTestId("draft-cc")).toHaveTextContent("Dario <dario@hqe.it>");
    expect(screen.getByTestId("draft-body")).toHaveTextContent("Nota: Urgente & più");
    expect(screen.getByRole("link", { name: /Apri in Gmail/ })).toHaveAttribute("target", "_blank");

    fireEvent.click(screen.getByTestId("draft-recipients-changed"));
    fireEvent.change(screen.getByTestId("draft-comment"), { target: { value: " mancava AIE " } });
    fireEvent.click(screen.getByTestId("draft-save-outcome"));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(saved));
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`/api/assign-drafts/${DRAFT.id}`);
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(String(init.body))).toEqual({ status: "INVIATA", recipientsChanged: true, textChanged: false, comment: "mancava AIE" });
  });

  it("not sent: no annotations on recipients and text", async () => {
    const fetchMock = vi.fn(async () => json({ ...DRAFT, status: "NON_INVIATA" }));
    vi.stubGlobal("fetch", fetchMock);
    render(<DraftCard draft={DRAFT} onChange={vi.fn()} />);
    fireEvent.click(screen.getByTestId("draft-not-sent"));
    expect(screen.queryByTestId("draft-recipients-changed")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("draft-save-outcome"));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ status: "NON_INVIATA" });
  });

  it("someone else's draft: readable, outcome left to whoever assigned", () => {
    render(<DraftCard draft={{ ...DRAFT, canClose: false }} onChange={vi.fn()} />);
    expect(screen.getByText("L'esito lo segna Mario Rossi (o un amministratore).")).toBeInTheDocument();
    expect(screen.queryByTestId("draft-outcome-form")).not.toBeInTheDocument();
  });

  it("closed draft: shows the outcome and lets whoever assigned correct it", () => {
    render(
      <DraftCard
        draft={{ ...DRAFT, status: "INVIATA", recipientsChanged: false, textChanged: true, closedAt: "2026-12-11T10:00:00.000Z", closedByName: "Mario Rossi" }}
        onChange={vi.fn()}
      />
    );
    expect(screen.getByTestId("draft-outcome")).toHaveTextContent("destinatari invariati · testo cambiato");
    fireEvent.click(screen.getByTestId("draft-edit-outcome"));
    expect(screen.getByTestId("draft-outcome-form")).toBeInTheDocument();
  });

  it("no recipients: Gmail cannot open", () => {
    render(<DraftCard draft={{ ...DRAFT, recipients: [] }} onChange={vi.fn()} />);
    expect(screen.getByTestId("draft-to")).toHaveTextContent("Nessun destinatario");
    expect(screen.getByTestId("draft-gmail")).toBeDisabled();
  });
});

describe("switch in the Assegna dialog and in the menu", () => {
  it("draft mode: the dialog says the mail does not leave by itself", () => {
    render(<AssignDialog practice={MOCK_DETAIL} open onOpenChange={vi.fn()} hasPending={false} onRun={vi.fn()} draftMode />);
    expect(screen.getByText(/La mail non parte da sola/)).toBeInTheDocument();
    expect(screen.getByLabelText("Nota (facoltativa, solo nella notifica dell'app)")).toBeInTheDocument();
  });

  it("draft mode: Lavorazione is required, the forecast is checked on submit, both go with the command", async () => {
    const onRun = vi.fn().mockResolvedValue(undefined);
    render(<AssignDialog practice={MOCK_DETAIL} open onOpenChange={vi.fn()} hasPending={false} onRun={onRun} draftMode />);
    fireEvent.click(screen.getByTestId("assign-group-AIE"));
    const submit = screen.getByTestId("assign-dialog-submit");
    expect(submit).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Lavorazione (finisce nella bozza)"), { target: { value: " la VS " } });
    expect(submit).toBeEnabled();

    fireEvent.click(submit);
    expect(await screen.findByRole("alert")).toHaveTextContent("Inserisci il forecast");
    expect(onRun).not.toHaveBeenCalled();

    const forecast = screen.getByLabelText("Forecast");
    fireEvent.change(forecast, { target: { value: "20122026" } });
    fireEvent.blur(forecast);
    fireEvent.click(submit);
    await waitFor(() =>
      expect(onRun).toHaveBeenCalledWith({ kind: "assign", groups: ["AIE"], note: undefined, lavorazione: "la VS", forecast: "2026-12-20" }, expect.any(String))
    );
  });

  it("off: the dialog and the menu are as before", () => {
    render(<AssignDialog practice={MOCK_DETAIL} open onOpenChange={vi.fn()} hasPending={false} onRun={vi.fn()} />);
    expect(screen.getByText(/ricevono una notifica e una mail/)).toBeInTheDocument();
    const { unmount } = render(<ConfigNav isAdmin={false} isLeader={false} canStats={false} />);
    expect(screen.queryByTestId("nav-config-bozze-mail")).not.toBeInTheDocument();
    unmount();
    render(<ConfigNav isAdmin={false} isLeader={false} canStats={false} canBozzeMail />);
    expect(screen.getByTestId("nav-config-bozze-mail")).toHaveTextContent("Bozze mail");
  });
});
