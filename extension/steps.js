// خطوة واحدة على الشاشة
for (const b of document.querySelectorAll("[data-go]")) b.onclick = () => {
  const picked = document.querySelector(".chips input:checked") || document.getElementById("other").value.trim();
  if (b.dataset.go === "s2" && !picked) return b.textContent = "اختار موقع الأول";
  for (const s of document.querySelectorAll("section")) s.hidden = s.id !== b.dataset.go;
  if (b.dataset.go === "s2") b.textContent = "التالي";
};
