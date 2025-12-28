function q(name, fallback=null){
    const v = new URLSearchParams(location.search).get(name);
    return v ?? fallback;
  }
  
  function clampHex(hex){
    if(!hex) return null;
    const h = hex.startsWith("#") ? hex : `#${hex}`;
    return /^#[0-9A-Fa-f]{6}$/.test(h) ? h : null;
  }
  
  function hexToRgba(hex, alpha){
    const h = hex.replace("#","");
    const r = parseInt(h.slice(0,2),16);
    const g = parseInt(h.slice(2,4),16);
    const b = parseInt(h.slice(4,6),16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  
  function setTheme(mode, accent){
    const root = document.documentElement;
    const a = clampHex(accent) || "#88a891";
    root.style.setProperty("--accent", a);
  
    if(mode === "dark"){
      root.style.setProperty("--bg", "#0f0f10");
      root.style.setProperty("--card", "#121214");
      root.style.setProperty("--text", "#f2f2f2");
      root.style.setProperty("--muted", "rgba(242,242,242,0.65)");
      root.style.setProperty("--border", "rgba(242,242,242,0.10)");
      root.style.setProperty("--shadow", "0 14px 40px rgba(0,0,0,0.45)");
    }
  }
  
  function parseValues(raw){
    // expects "1,1,0,1..."
    const vals = (raw || "1,1,0,1,1,1,0")
      .split(",")
      .map(s => s.trim())
      .filter(Boolean)
      .map(x => (x === "1" ? 1 : 0));
    return vals.length ? vals : [1,1,0,1,1,1,0];
  }
  
  function streakFromEnd(vals){
    let s = 0;
    for(let i=vals.length-1; i>=0; i--){
      if(vals[i] === 1) s++;
      else break;
    }
    return s;
  }
  
  function pct(vals){
    const sum = vals.reduce((a,b)=>a+b,0);
    return Math.round((sum / vals.length) * 100);
  }
  
  function labelsFor(n){
    // minimalist labels: only ends
    const labels = Array.from({length:n}, ()=>"");
    if(n >= 2){
      labels[0] = "start";
      labels[n-1] = "today";
    }
    return labels;
  }
  
  (function init(){
    const mode = q("mode","light");
    const accentRaw = q("accent","#88a891");
    const accent = decodeURIComponent(accentRaw);
    setTheme(mode, accent);
  
    const title = q("title","Habit");
    document.getElementById("title").textContent = title;
  
    const vals = parseValues(q("v","1,1,0,1,1,1,0"));
    document.getElementById("nDays").textContent = String(vals.length);
  
    document.getElementById("completion").textContent = `${pct(vals)}%`;
    document.getElementById("streak").textContent = String(streakFromEnd(vals));
    document.getElementById("pill").textContent = "●";
  
    const ctx = document.getElementById("chart").getContext("2d");
    const accentHex = clampHex(decodeURIComponent(accent)) || "#88a891";
  
    const gradient = ctx.createLinearGradient(0, 0, 0, 180);
    gradient.addColorStop(0, hexToRgba(accentHex, 0.26));
    gradient.addColorStop(1, hexToRgba(accentHex, 0.00));
  
    new Chart(ctx, {
      type: "line",
      data: {
        labels: labelsFor(vals.length),
        datasets: [{
          data: vals,
          borderColor: accentHex,
          backgroundColor: gradient,
          fill: true,
          tension: 0.38,
          borderWidth: 2.6,
          pointRadius: 3,
          pointHoverRadius: 4,
          pointBackgroundColor: accentHex,
          pointBorderColor: accentHex
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            displayColors: false,
            callbacks: {
              title: () => "",
              label: (t) => (t.raw === 1 ? "Done" : "Missed")
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { display: false }
          },
          y: {
            min: 0,
            max: 1,
            ticks: { stepSize: 1, display: false },
            grid: { color: mode === "dark" ? "rgba(242,242,242,0.10)" : "rgba(0,0,0,0.06)", drawBorder: false }
          }
        }
      }
    });
  })();
  