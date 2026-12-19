(() => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
      const customCursor = document.querySelector(".custom-cursor");

      if (!coarsePointer && !reducedMotion && window.matchMedia("(hover: hover)").matches) {
        document.documentElement.classList.add("has-custom-cursor");
        const interactiveElements = document.querySelectorAll("a, button, input, textarea, [role='button']");
        interactiveElements.forEach(element => {
          element.addEventListener("pointerenter", () => customCursor.classList.add("is-hovering"));
          element.addEventListener("pointerleave", () => customCursor.classList.remove("is-hovering"));
        });
        window.addEventListener("pointermove", event => {
          if (event.pointerType === "touch") return;
          customCursor.style.left = event.clientX + "px";
          customCursor.style.top = event.clientY + "px";
          customCursor.classList.add("is-visible");
        }, { passive: true });
        window.addEventListener("pointerdown", () => customCursor.classList.add("is-clicking"), { passive: true });
        window.addEventListener("pointerup", () => customCursor.classList.remove("is-clicking"), { passive: true });
        document.addEventListener("pointerleave", () => customCursor.classList.remove("is-visible"));
      }

      // Mobile menu
      const menuButton = document.querySelector(".menu-toggle");
      const menu = document.querySelector(".nav-links");
      const closeMenu = () => {
        menu.classList.remove("is-open");
        document.body.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Buka menu");
      };
      menuButton.addEventListener("click", () => {
        const opening = !menu.classList.contains("is-open");
        menu.classList.toggle("is-open", opening);
        document.body.classList.toggle("menu-open", opening);
        menuButton.setAttribute("aria-expanded", String(opening));
        menuButton.setAttribute("aria-label", opening ? "Tutup menu" : "Buka menu");
      });
      menu.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
      document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

      // Let the hero card respond to pointer movement and dragging.
      const profileCard = document.getElementById("profile-card");
      const heroArt = profileCard.closest(".hero-art");
      let activePointerId = null, pointerStartX = 0, pointerStartY = 0;
      const resetCard = () => {
        profileCard.style.transform = "";
        profileCard.classList.remove("is-dragging", "is-pressed");
        activePointerId = null;
      };
      const moveCard = (event, dragging) => {
        const bounds = heroArt.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
        const y = (event.clientY - bounds.top) / bounds.height * 2 - 1;
        const tiltX = Math.max(-1, Math.min(1, y)) * -7;
        const tiltY = Math.max(-1, Math.min(1, x)) * 9;
        const shiftX = dragging ? Math.max(-45, Math.min(45, event.clientX - pointerStartX)) : 0;
        const shiftY = dragging ? Math.max(-45, Math.min(45, event.clientY - pointerStartY)) : 0;
        profileCard.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotateZ(3deg) translate3d(${shiftX}px, ${shiftY}px, 0)`;
      };
      profileCard.addEventListener("pointerenter", event => {
        if (event.pointerType === "mouse") moveCard(event, false);
      });
      profileCard.addEventListener("pointermove", event => {
        if (activePointerId !== null && event.pointerId !== activePointerId) return;
        if (event.pointerType === "mouse") moveCard(event, activePointerId === event.pointerId);
      });
      profileCard.addEventListener("pointerdown", event => {
        profileCard.classList.add("is-pressed");
        if (event.pointerType !== "mouse") {
          moveCard(event, false);
          return;
        }
        event.preventDefault();
        activePointerId = event.pointerId;
        pointerStartX = event.clientX;
        pointerStartY = event.clientY;
        profileCard.classList.add("is-dragging");
        profileCard.setPointerCapture(event.pointerId);
      });
      profileCard.addEventListener("pointerup", event => {
        if (activePointerId !== null && event.pointerId !== activePointerId) return;
        resetCard();
      });
      profileCard.addEventListener("pointercancel", resetCard);
      profileCard.addEventListener("pointerleave", event => {
        if (event.pointerType === "mouse" && activePointerId === null) resetCard();
      });
      profileCard.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          profileCard.classList.add("is-pressed");
        }
      });
      profileCard.addEventListener("keyup", event => {
        if (event.key === "Enter" || event.key === " ") resetCard();
      });
      profileCard.addEventListener("blur", resetCard);

      // Typing subtitle
      const typingTarget = document.querySelector(".hero-role");
      const roles = ["Siswi Rekayasa Perangkat Lunak", "Web Development Enthusiast", "UI/UX Explorer"];
      let roleIndex = 0, characterIndex = roles[0].length, deleting = true;
      const typeNext = () => {
        if (reducedMotion) { typingTarget.firstChild.textContent = roles[0] + " "; return; }
        const role = roles[roleIndex];
        characterIndex += deleting ? -1 : 1;
        typingTarget.firstChild.textContent = role.slice(0, characterIndex) + " ";
        let delay = deleting ? 38 : 65;
        if (characterIndex <= 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 350; }
        else if (characterIndex >= roles[roleIndex].length) { deleting = true; delay = 1500; }
        window.setTimeout(typeNext, delay);
      };
      window.setTimeout(typeNext, 1600);

      // Scroll reveal and active navigation
      const revealItems = document.querySelectorAll(".reveal");
      if ("IntersectionObserver" in window && !reducedMotion) {
        const revealObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        }, { threshold: .12 });
        revealItems.forEach(item => revealObserver.observe(item));
      } else {
        revealItems.forEach(item => item.classList.add("is-visible"));
      }

      const sections = document.querySelectorAll("main section[id]");
      const navLinks = document.querySelectorAll(".nav-links a");
      if ("IntersectionObserver" in window) {
        const navObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(link => {
              if (link.getAttribute("href") === "#" + entry.target.id) link.setAttribute("aria-current", "page");
              else link.removeAttribute("aria-current");
            });
          });
        }, { rootMargin: "-35% 0px -55% 0px" });
        sections.forEach(section => navObserver.observe(section));
      }

      // A lightweight, pointer-transparent pastel mist trail on fine-pointer devices.
      if (!coarsePointer && !reducedMotion) {
        const canvas = document.getElementById("mist-canvas");
        const context = canvas.getContext("2d");
        const particles = [];
        let width = 0, height = 0, frame;
        const resize = () => {
          const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
          width = window.innerWidth; height = window.innerHeight;
          canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
          context.setTransform(ratio, 0, 0, ratio, 0, 0);
        };
        const colors = [350, 25, 52, 135, 190, 255, 300]; // merah, oranye, kuning, hijau, cyan, ungu, magenta
        const addParticle = (x, y, hue, speed, radius) => {
          const angle = Math.random() * Math.PI * 2;
          particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius,
            life: .72 + Math.random() * .28,
            hue
          });
        };
        const animate = () => {
          context.clearRect(0, 0, width, height);
          for (let i = particles.length - 1; i >= 0; i--) {
            const particle = particles[i];
            particle.life -= .012;
            particle.radius *= .993;
            particle.x += particle.vx;
            particle.y += particle.vy;
            if (particle.life <= 0 || particle.radius < .7) { particles.splice(i, 1); continue; }
            const gradient = context.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, particle.radius);
            gradient.addColorStop(0, `hsla(${particle.hue}, 100%, 60%, ${particle.life * .6})`);
            gradient.addColorStop(.55, `hsla(${particle.hue}, 100%, 58%, ${particle.life * .3})`);
            gradient.addColorStop(1, `hsla(${particle.hue}, 100%, 56%, 0)`);
            context.fillStyle = gradient;
            context.beginPath();
            context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            context.fill();
          }
          frame = window.requestAnimationFrame(animate);
        };
        window.addEventListener("resize", resize, { passive: true });
        window.addEventListener("pointermove", event => {
          if (event.pointerType === "touch") return;
          for (let i = 0; i < 3; i++) {
            addParticle(
              event.clientX + (Math.random() - .5) * 12,
              event.clientY + (Math.random() - .5) * 12,
              colors[Math.floor(Math.random() * colors.length)],
              .2 + Math.random() * .5,
              12 + Math.random() * 20
            );
          }
          if (particles.length > 180) particles.splice(0, particles.length - 180);
        }, { passive: true });
        window.addEventListener("pointerdown", event => {
          if (event.pointerType === "touch") return;
          for (let i = 0; i < 16; i++) {
            addParticle(event.clientX, event.clientY, colors[i % colors.length], .8 + Math.random() * 1.8, 8 + Math.random() * 14);
          }
          if (particles.length > 180) particles.splice(0, particles.length - 180);
        }, { passive: true });
        resize();
        frame = window.requestAnimationFrame(animate);
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) window.cancelAnimationFrame(frame);
          else frame = window.requestAnimationFrame(animate);
        });
      }

      const contactForm = document.getElementById("contact-form");
      contactForm.addEventListener("submit", async event => {
        event.preventDefault();
        const status = document.getElementById("form-status");
        if (window.location.protocol === "file:") {
          status.textContent = "Form email tidak bisa mengirim dari file lokal. Buka halaman lewat Live Server atau hosting.";
          return;
        }
        if (!contactForm.reportValidity()) return;

        const submitButton = contactForm.querySelector("button[type='submit']");
        const payload = {};
        new FormData(contactForm).forEach((value, key) => { payload[key] = value; });
        submitButton.disabled = true;
        status.textContent = "";

        try {
          const response = await fetch(contactForm.dataset.ajaxAction, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(payload)
          });
          const responseText = await response.text();
          let result;
          try {
            result = JSON.parse(responseText);
          } catch {
            throw new Error(`Layanan form tidak merespons dengan benar (HTTP ${response.status}). Pastikan email FormSubmit sudah diaktivasi.`);
          }
          if (!response.ok || String(result.success) !== "true") {
            throw new Error(result.message || `Pengiriman ditolak oleh layanan form (HTTP ${response.status}).`);
          }
          contactForm.reset();
        } catch (error) {
          console.error("Contact form submission failed:", error);
          status.textContent = error instanceof Error ? `Pesan belum terkirim: ${error.message}` : "Pesan belum terkirim. Silakan coba lagi.";
        } finally {
          submitButton.disabled = false;
        }
      });

      // Foto profil: miring 3D mengikuti kursor
const photoTilt = document.querySelector(".photo-tilt");
if (photoTilt && !reducedMotion && !coarsePointer) {
  const stage = photoTilt.closest(".portrait-stage");
  let lastSparkleAt = 0;
  stage.addEventListener("pointermove", event => {
    const now = performance.now();
    if (now - lastSparkleAt < 55) return;
    lastSparkleAt = now;
    const bounds = stage.getBoundingClientRect();
    for (let i = 0; i < 2; i++) {
      const sparkle = document.createElement("span");
      sparkle.className = "photo-sparkle";
      sparkle.textContent = i ? "✧" : "✦";
      sparkle.style.left = `${event.clientX - bounds.left + (Math.random() - .5) * 24}px`;
      sparkle.style.top = `${event.clientY - bounds.top + (Math.random() - .5) * 24}px`;
      sparkle.style.setProperty("--spark-x", `${(Math.random() - .5) * 42}px`);
      sparkle.style.setProperty("--spark-y", `${(Math.random() - .5) * 42 - 12}px`);
      stage.append(sparkle);
      window.setTimeout(() => sparkle.remove(), 750);
    }
  }, { passive: true });
  stage.addEventListener("pointermove", event => {
    const b = stage.getBoundingClientRect();
    const x = (event.clientX - b.left) / b.width * 2 - 1;
    const y = (event.clientY - b.top) / b.height * 2 - 1;
    photoTilt.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 10}deg)`;
  });
  stage.addEventListener("pointerleave", () => { photoTilt.style.transform = ""; });
}

      document.getElementById("year").textContent = new Date().getFullYear();
    })();
