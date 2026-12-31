import styled, { createGlobalStyle, keyframes } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  :root {
    --bg: #000000;
    --panel: #0a0a0a;
    --line: #1e1e1e;
    --text: #f2f2f2;
    --muted: #8a8a8a;
    --green: #76ff03;
    --purple: #9d00ff;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  button, input { font: inherit; }
`;

const rise = keyframes`
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
`;

const growBar = keyframes`
  from { transform: scaleY(0); }
  to { transform: scaleY(1); }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  40% { transform: scale(1.06); }
  100% { transform: scale(1); }
`;

export const AppDetails = styled.main`
  max-width: 880px;
  margin: 0 auto;
  padding: 28px 20px 64px;
  animation: ${rise} 0.5s ease both;

  header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 8px;

    img { width: 52px; height: 52px; border-radius: 12px; }
    h1 { font-size: 30px; letter-spacing: -0.5px; font-weight: 800; }
    h1 span { color: var(--green); }
    .spacer { flex: 1; }

    button {
      background: var(--panel);
      border: 1px solid var(--line);
      color: var(--text);
      border-radius: 999px;
      padding: 7px 14px;
      cursor: pointer;
      font-weight: 700;
      transition: border-color 0.2s, transform 0.15s;
    }
    button:hover { border-color: var(--green); transform: translateY(-1px); }
  }

  .tagline { color: var(--muted); margin-bottom: 26px; }
  .mode { color: var(--muted); font-size: 13px; display: flex; align-items: center; gap: 6px; margin-bottom: 18px; }
  .mode svg { color: var(--green); }

  section {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 18px;
    padding: 20px;
    margin-bottom: 16px;
    animation: ${rise} 0.5s ease both;
  }
  section h2 {
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 1.6px;
    color: var(--muted);
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  section h2 svg { color: var(--purple); }

  .group-hero {
    text-align: center;
    border-color: var(--green);
    background: linear-gradient(180deg, rgba(118, 255, 3, 0.10), var(--panel) 65%);
    padding: 30px 20px;
    small { color: var(--muted); text-transform: uppercase; letter-spacing: 1.8px; font-size: 12px; font-weight: 700; }
    strong {
      display: block;
      font-size: 92px;
      font-weight: 800;
      color: var(--green);
      font-variant-numeric: tabular-nums;
      line-height: 1.05;
    }
    .unit { display: block; color: var(--muted); font-size: 14px; text-transform: uppercase; letter-spacing: 2px; margin-top: -4px; }
    .group-chips {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 22px;
      div {
        background: rgba(0, 0, 0, 0.45);
        border: 1px solid var(--line);
        border-radius: 14px;
        padding: 12px 8px;
        display: grid;
        gap: 2px;
      }
      b { font-size: 26px; font-weight: 800; color: var(--text); font-variant-numeric: tabular-nums; line-height: 1.1; }
      small { font-size: 10px; letter-spacing: 1.2px; }
    }
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    background: none;
    border: none;
    padding: 0;

    div {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 18px;
    }
    small { color: var(--muted); text-transform: uppercase; letter-spacing: 1.4px; font-size: 11px; }
    strong {
      display: block;
      font-size: 44px;
      font-weight: 800;
      color: var(--green);
      font-variant-numeric: tabular-nums;
      line-height: 1.1;
    }
    span { color: var(--muted); font-size: 13px; }
  }

  .stats.personal strong { font-size: 30px; color: var(--text); }

  .add-row {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 10px;
    margin-bottom: 16px;
  }
  .big-add {
    width: 100%;
    background: var(--green);
    color: #000;
    border: none;
    border-radius: 16px;
    padding: 18px;
    font-size: 20px;
    font-weight: 800;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition: transform 0.15s, box-shadow 0.2s;
  }
  .big-add:hover { transform: translateY(-2px); box-shadow: 0 10px 32px rgba(118, 255, 3, 0.25); }
  .big-add:active { animation: ${pulse} 0.3s ease; }
  .big-remove {
    background: var(--panel);
    color: var(--text);
    border: 1px solid var(--line);
    border-radius: 16px;
    padding: 18px 22px;
    font-size: 20px;
    font-weight: 800;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition: transform 0.15s, border-color 0.2s, opacity 0.2s;
  }
  .big-remove:hover:not(:disabled) { transform: translateY(-2px); border-color: var(--purple); }
  .big-remove:disabled { opacity: 0.35; cursor: not-allowed; }

  form.row {
    display: grid;
    grid-template-columns: 1fr 130px auto;
    gap: 10px;

    label { display: grid; gap: 6px; color: var(--muted); font-size: 13px; }
    input {
      background: #000;
      border: 1px solid var(--line);
      border-radius: 12px;
      color: var(--text);
      padding: 12px;
      color-scheme: dark;
    }
    input:focus { outline: none; border-color: var(--green); }
    button {
      align-self: end;
      background: var(--purple);
      color: #fff;
      border: none;
      border-radius: 12px;
      padding: 13px 20px;
      font-weight: 800;
      cursor: pointer;
      transition: transform 0.15s, filter 0.2s;
    }
    button:hover { transform: translateY(-1px); filter: brightness(1.15); }
  }

  .chart {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    height: 140px;

    figure {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      height: 100%;
      gap: 6px;
      min-width: 0;
    }
    .bar {
      width: 100%;
      max-width: 34px;
      background: linear-gradient(180deg, var(--green), #2e7d00);
      border-radius: 6px 6px 0 0;
      transform-origin: bottom;
      animation: ${growBar} 0.6s ease both;
      min-height: 3px;
    }
    .bar.purple { background: linear-gradient(180deg, var(--purple), #4a007a); }
    figcaption { color: var(--muted); font-size: 10px; white-space: nowrap; }
    .value { font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums; }
  }

  .ranking {
    list-style: none;
    display: grid;
    gap: 10px;

    li {
      display: grid;
      grid-template-columns: 34px 1fr auto;
      align-items: center;
      gap: 12px;
    }
    li.empty { display: block; }
    .pos {
      width: 30px; height: 30px;
      border-radius: 50%;
      border: 1px solid var(--line);
      display: grid; place-items: center;
      font-weight: 800; font-size: 13px;
    }
    li:first-child .pos { background: var(--green); color: #000; border-color: var(--green); }
    .who { min-width: 0; }
    .who b { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .who small { color: var(--muted); }
    .track { height: 8px; background: #161616; border-radius: 99px; margin-top: 6px; overflow: hidden; }
    .fill {
      height: 100%;
      background: linear-gradient(90deg, var(--purple), var(--green));
      border-radius: 99px;
      transition: width 0.7s ease;
    }
    .total { font-size: 22px; font-weight: 800; font-variant-numeric: tabular-nums; }
  }

  .history { list-style: none; display: grid; gap: 8px; }
  .history li {
    display: flex;
    align-items: center;
    gap: 12px;
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 10px 14px;
  }
  .history .when { color: var(--muted); font-size: 13px; min-width: 92px; }
  .history .how { font-weight: 800; color: var(--green); font-variant-numeric: tabular-nums; }
  .history .spacer { flex: 1; }
  .history button {
    background: none;
    border: 1px solid var(--line);
    color: var(--muted);
    border-radius: 8px;
    padding: 6px 8px;
    cursor: pointer;
    display: grid;
    place-items: center;
    transition: color 0.2s, border-color 0.2s;
  }
  .history button:hover { color: var(--text); border-color: var(--purple); }
  .empty { color: var(--muted); }

  .onboard {
    max-width: 420px;
    margin: 12vh auto 0;
    text-align: center;

    img { width: 140px; height: 140px; border-radius: 28px; margin-bottom: 18px; }
    h1 { font-size: 40px; font-weight: 800; letter-spacing: -0.5px; }
    h1 span { color: var(--green); }
    p { color: var(--muted); margin: 10px 0 24px; }
    form { display: grid; gap: 12px; }
    input {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 14px;
      color: var(--text);
      padding: 16px;
      font-size: 18px;
      text-align: center;
    }
    input:focus { outline: none; border-color: var(--green); }
    button {
      background: var(--green);
      color: #000;
      border: none;
      border-radius: 14px;
      padding: 16px;
      font-size: 18px;
      font-weight: 800;
      cursor: pointer;
      transition: transform 0.15s, box-shadow 0.2s;
    }
    button:hover { transform: translateY(-2px); box-shadow: 0 10px 32px rgba(118, 255, 3, 0.25); }
  }

  footer { color: var(--muted); font-size: 13px; text-align: center; margin-top: 28px; }
  footer button { background: none; border: none; color: var(--muted); text-decoration: underline; cursor: pointer; }

  @media (max-width: 560px) {
    .group-hero strong { font-size: 68px; }
    .stats strong { font-size: 32px; }
    form.row { grid-template-columns: 1fr 1fr; }
    form.row button { grid-column: 1 / -1; }
  }
`;
