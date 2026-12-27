const title = "StudyMateAI",
  roles = ["learner"],
  campus = false;
import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";
import "./theme.css";
import scene from "./scene.svg";
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api" });
const auth = () => ({ Authorization: "Bearer " + sessionStorage.token });
function Form({ submit, children, label }) {
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        let f = e.target;
        if (await submit(Object.fromEntries(new FormData(f)))) f.reset();
      }}
    >
      {children}
      <button>{label}</button>
    </form>
  );
}
const field = (name, placeholder, type = "text", required = true) => (
  <input {...{ name, placeholder, type, required }} aria-label={placeholder} />
);
function App() {
  const previous = React.useRef({}),
    [notice, tell] = state("");
  useEffect(() => {
    if (!x) {
      previous.current = {};
      tell("");
      return;
    }
    for (const item of x.orders || x.applications || []) {
      if (
        previous.current[item.id] &&
        previous.current[item.id] !== item.status
      )
        tell((item.title || "Order #" + item.id) + " · " + item.status);
      previous.current[item.id] = item.status;
    }
  });
  const [x, set] = state(null),
    [error, msg] = state(""),
    [signup, mode] = state(false),
    [logged, login] = state(!!sessionStorage.token);
  function logout() {
    sessionStorage.removeItem("token");
    set(null);
    login(false);
  }
  function fail(e) {
    if (e.response?.status === 401) logout();
    msg(JSON.stringify(e.response?.data || e.message));
    return false;
  }
  async function load() {
    try {
      let r = await api.get("/work", { headers: auth() });
      set(r.data);
    } catch (e) {
      fail(e);
    }
  }
  useEffect(() => {
    if (logged) {
      load();
      let id = setInterval(load, 10000);
      return () => clearInterval(id);
    }
  }, [logged]);
  async function send(action, data = {}) {
    msg("");
    try {
      let body = { action, ...data };
      if (data.file) {
        body = new FormData();
        Object.entries({ action, ...data }).forEach(([k, v]) =>
          body.append(k, v),
        );
      }
      let r = await api.post("/work", body, {
        headers: auth(),
        responseType: action === "bill" ? "blob" : "json",
      });
      if (action === "bill") {
        let a = document.createElement("a");
        a.href = URL.createObjectURL(r.data);
        a.download = "receipt.pdf";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      } else if (r.data.url) location.assign(r.data.url);
      else set(r.data);
      return true;
    } catch (e) {
      return fail(e);
    }
  }
  return (
    <>
      <header>
        <strong>{title}</strong>
        <span>Public demo · Use fictional details only</span>
        {x && <button onClick={logout}>{x.user} · Sign out</button>}
      </header>
      {notice && (
        <aside role="status">
          {notice} <button onClick={() => tell("")}>Dismiss</button>
        </aside>
      )}
      {error && <aside role="alert">{error}</aside>}
      {!logged ? (
        <main className="access">
          <div className="feature"><img alt="" src={scene}/><h2>Your study room.</h2><p>Turn notes into quizzes, practise questions and plan your week.</p></div>
          <div className="gate">
          <small>Learner access</small>
          <h1>{signup ? "Join " + title : "Continue studying"}</h1>
          <Form
            label={signup ? "Create account" : "Sign in"}
            submit={async (data) => {
              try {
                if (signup) await api.post("/register", data);
                sessionStorage.token = (
                  await api.post("/login", data)
                ).data.access;
                msg("");
                login(true);
                return true;
              } catch (e) {
                return fail(e);
              }
            }}
          >
            {field("username", "Username")}
            {field("password", "Password · 10+ characters", "password")}
            {signup && (
              <select name="role">
                {roles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            )}
          </Form>
          <button className="quiet" onClick={() => mode(!signup)}>
            {signup ? "Back to sign in" : "Create account"}
          </button>
          </div>
        </main>
      ) : (
        x && <Panel {...{ x, send, msg }} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);

function Panel({ x, send, msg }) {
  const [q, ask] = state("");
  function voice() {
    let R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return msg("Speech unavailable");
    let r = new R();
    r.onresult = (e) => ask(e.results[0][0].transcript);
    r.start();
  }
  const [mode, choose] = state("Coding");
  const prompts = {
    Coding: "What is the time complexity of binary search on a sorted array?",
    Aptitude:
      "A price rises 20% and falls 20%. What is the net percentage change?",
    Interview:
      "Describe a challenging project using situation, task, action and result.",
    Placement:
      "Pitch a project, naming the problem, your contribution and measurable impact.",
    English: "Introduce yourself in 40–80 words with one concrete example.",
    Discussion:
      "Make a case for AI tutors, acknowledge a counterargument and conclude.",
  };
  const next = x.tasks.find((t) => !t.done);
  return (
    <main>
      <section className="banner">
        <small>
          {x.online
            ? "Configured provider · prompts and excerpts sent to provider"
            : "Offline · extractive study tools"}
        </small>
        <h1>Study room</h1>
        {x.tasks.filter((t) => t.done).length} of {x.tasks.length} complete ·{" "}
        {next ? "Review " + next.topic + " next" : "Plan your next session"}
      </section>
      <Form
        label="Ask"
        submit={async (d) => {
          if (await send("ask", d)) ask("");
        }}
      >
        {field("subject", "Subject")}
        <select name="mode">
          {[
            "Tutor",
            "Notes",
            "Quiz",
            "Coding",
            "Aptitude",
            "Placement",
            "Interview",
            "English",
            "Discussion",
          ].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <textarea
          required
          name="question"
          placeholder="Ask a question or choose a topic"
          value={q}
          onChange={(e) => ask(e.target.value)}
        />
      </Form>
      <details>
        <summary>Practice with offline feedback</summary>
        <article>
          <select value={mode} onChange={(e) => choose(e.target.value)}>
            {Object.keys(prompts).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <p>{prompts[mode]}</p>
          <Form
            key={mode}
            label="Check answer"
            submit={(d) => send("practice", { mode, ...d })}
          >
            <textarea required name="response" placeholder="Your response" />
          </Form>
          <p>
            Feedback appears in history. Open responses use a simple checklist.
          </p>
        </article>
      </details>
      <button className="quiet" onClick={voice}>
        Dictate
      </button>
      <div className="gridbox">
        <article>
          <h2>Library</h2>
          {x.docs.join(", ")}
          <Form label="Index PDF or text" submit={(d) => send("upload", d)}>
            {field("file", "Document", "file")}
          </Form>
        </article>
        <article>
          <h2>Timetable · IST</h2>
          <Form label="Schedule" submit={(d) => send("task", d)}>
            {field("topic", "Task")}
            {field("due", "When", "datetime-local")}
          </Form>
          {x.tasks.map((t) => (
            <p key={t.id}>
              {t.topic} · {new Date(t.due).toLocaleString()}{" "}
              {t.done ? (
                "✓"
              ) : (
                <button onClick={() => send("done", t)}>Done</button>
              )}
            </p>
          ))}
        </article>
        <article>
          <h2>Preferences</h2>
          <Form
            key={x.memory + x.enabled}
            label="Save"
            submit={async (d) => {
              await send("memory", d);
            }}
          >
            <label>
              <input
                type="checkbox"
                name="enabled"
                defaultChecked={x.enabled}
              />{" "}
              Use recent context
            </label>
            <textarea
              name="memory"
              defaultValue={x.memory}
              placeholder="Learning preferences"
            />
          </Form>
          <button
            className="quiet"
            onClick={() =>
              confirm("Clear all conversations, memory and documents?") &&
              send("erase")
            }
          >
            Clear history and files
          </button>
        </article>
      </div>
      {[...x.messages].reverse().map((m) => (
        <article key={m.id}>
          <small>
            {m.conversation__title} / {m.role}
          </small>
          <p>{m.content}</p>
          <button
            className="quiet"
            onClick={() =>
              speechSynthesis.speak(new SpeechSynthesisUtterance(m.content))
            }
          >
            Read aloud
          </button>
        </article>
      ))}
    </main>
  );
}
