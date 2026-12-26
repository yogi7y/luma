// @vitest-environment jsdom
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ColorGuide } from "./ColorGuide";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("updates all palette and role buttons without losing the inline view", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<ColorGuide theme="Sage Light" />);
  expect(screen.getAllByRole("button")).toHaveLength(54);
  await user.click(screen.getByRole("button", { name: "Canvas" }));
  expect(await navigator.clipboard.readText()).toBe("#faf6ef");
  expect(await screen.findByRole("status")).toHaveProperty(
    "textContent",
    "Copied to clipboard",
  );
  expect(screen.getByText("Sage")).toBeTruthy();
  expect(screen.getByText("Fills pages, cards and dialogs.")).toBeTruthy();
  rerender(<ColorGuide theme="Rose Dark" />);
  expect(screen.getByText("Rose")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Red 300" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Action" }));
  expect(await navigator.clipboard.readText()).toBe("#ff879f");
  expect(screen.getAllByRole("button")).toHaveLength(54);
  expect(screen.getByRole("button", { name: "Canvas" }).title).toBe("#212123");
});

it("selects the value for manual copy after a rejected clipboard write", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(
    new Error("Denied"),
  );
  render(<ColorGuide theme="Sage Light" />);
  await user.click(screen.getByText("Canvas"));
  const field = (await screen.findByRole("textbox")) as HTMLTextAreaElement;
  expect(field.value.slice(field.selectionStart, field.selectionEnd)).toBe(
    "#faf6ef",
  );
  await user.keyboard("{Escape}");
  expect(document.activeElement).toBe(screen.getByText("Canvas"));
});

it.each(["Sage Light", "Rose Dark"] as const)(
  "shows 22 swatches and 31 roles inline in %s",
  async (theme) => {
    const user = userEvent.setup();
    const { container } = render(<ColorGuide theme={theme} />);
    expect(container.querySelectorAll(".palette button")).toHaveLength(22);
    expect(container.querySelectorAll(".roles button")).toHaveLength(31);
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "View code for Colors" }),
    );
    await user.tab();
    const first = screen.getByRole("button", { name: /Copy Neutral 100/ });
    expect(document.activeElement).toBe(first);
    await user.keyboard("{Enter}");
    expect(await navigator.clipboard.readText()).toBe(
      theme === "Sage Light" ? "#ffffff" : "#f8f8f8",
    );
  },
);
