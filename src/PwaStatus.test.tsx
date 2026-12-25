import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import PwaStatus from "./PwaStatus";
afterEach(cleanup);
describe("PixelTools installation UI",()=>{
 it("offers clear manual instructions when a browser prompt is unavailable",()=>{
  render(<PwaStatus/>);
  fireEvent.click(screen.getByRole("button",{name:"How to install"}));
  expect(screen.getByText(/Add to Home Screen/)).toBeTruthy();
 });
 it("only invokes a deferred browser install prompt in response to a user click",async()=>{
  render(<PwaStatus/>);
  const prompt=vi.fn(async()=>{});
  const event=Object.assign(new Event("beforeinstallprompt",{cancelable:true}),{prompt,userChoice:Promise.resolve({outcome:"accepted"})});
  act(()=>window.dispatchEvent(event));
  expect(event.defaultPrevented).toBe(true);
  expect(prompt).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button",{name:"Install app"}));
  expect(await screen.findByText("PixelTools is installed")).toBeTruthy();
  expect(prompt).toHaveBeenCalledOnce();
 });
});
