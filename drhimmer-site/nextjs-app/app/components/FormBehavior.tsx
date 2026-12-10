"use client";

import { useEffect } from "react";

/**
 * Checks every form on the page when it is sent. Errors are explained in words, and nothing typed is lost.
 * Forms are marked with data-lead-form; see the form blocks in Block.tsx.
 */
export default function FormBehavior() {
  useEffect(() => {
    const stop = new AbortController();

    document.querySelectorAll<HTMLFormElement>("[data-lead-form]").forEach((form) => {
      const summary = form.querySelector<HTMLElement>("[data-summary]")!;
      const list = summary.querySelector("ul")!;

      const clear = (wrap: Element) => {
        wrap.classList.remove("invalid");
        wrap.querySelector(".error")?.remove();
        wrap.querySelectorAll("[aria-invalid]").forEach((el) => {
          el.removeAttribute("aria-invalid");
          el.removeAttribute("aria-describedby");
        });
      };

      const check = () => {
        const problems: { message: string; target: HTMLInputElement | HTMLTextAreaElement }[] = [];
        form.querySelectorAll<HTMLElement>("[data-field]").forEach((wrap) => {
          clear(wrap);
          const first = wrap.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")!;
          const value = first.value.trim();
          const emailLooksWrong = first.type === "email" && value !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
          if ((first.required && !value) || emailLooksWrong) {
            const message = first.dataset.msg ?? "";
            const el = document.createElement("span");
            el.className = "error";
            el.id = "err-" + first.id;
            el.textContent = message;
            wrap.classList.add("invalid");
            wrap.append(el);
            first.setAttribute("aria-invalid", "true");
            first.setAttribute("aria-describedby", el.id);
            problems.push({ message, target: first });
          }
        });
        return problems;
      };

      // Clear a field's error as soon as the person fixes it. Never validate while they type.
      form.addEventListener("input", (e) => {
        const wrap = (e.target as Element).closest("[data-field]");
        if (wrap?.classList.contains("invalid")) clear(wrap);
      }, { signal: stop.signal });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const problems = check();
        list.replaceChildren();
        if (problems.length) {
          problems.forEach(({ message, target }) => {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.href = "#" + target.id;
            a.textContent = message;
            a.addEventListener("click", (ev) => { ev.preventDefault(); target.focus(); });
            li.append(a);
            list.append(li);
          });
          summary.hidden = false;
          summary.focus();
          return;
        }
        summary.hidden = true;
        // No destination is wired up yet. Nothing the person typed leaves the page or enters the address.
        // This is the one place to plug in delivery (Resend) later.
        window.location.assign(form.dataset.thanks!);
      }, { signal: stop.signal });
    });

    return () => stop.abort();
  }, []);

  return null;
}
