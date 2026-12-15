/* Tema de Natal: neve atmosférica em três camadas de profundidade no hero.
   Só é baixado quando head.html liga data-season="natal" (dezembro ou ?tema=natal).

   Detalhes de desenho e desempenho:
   - Três sprites offscreen (floco suave com halo radial, cristal geométrico
     hexagonal de 6 braços e bokeh macio em primeiro plano): zero criação de
     gradientes por quadro, suave em 60 fps e nítido em telas Retina.
   - Vento acoplado (brisa global lenta + microturbulência individual) e
     inclinação bem sutil conforme o ponteiro do mouse no hero.
   - Entrada e saída suaves nas bordas superior e inferior (os flocos se
     dissolvem no degradê do hero em vez de sumir de corte).
   - Respeita prefers-reduced-motion; pausa quando o hero sai da viewport ou
     a aba fica oculta. */
(function () {
  'use strict';

  function criarSpriteFloco(tamanho) {
    var c = document.createElement('canvas');
    c.width = c.height = tamanho;
    var g = c.getContext('2d');
    var m = tamanho / 2;
    var grad = g.createRadialGradient(m, m, 0, m, m, m);
    grad.addColorStop(0.0, 'rgba(255, 253, 248, 0.96)');
    grad.addColorStop(0.38, 'rgba(242, 247, 255, 0.62)');
    grad.addColorStop(0.72, 'rgba(218, 232, 255, 0.16)');
    grad.addColorStop(1.0, 'rgba(218, 232, 255, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, tamanho, tamanho);
    return c;
  }

  function criarSpriteBokeh(tamanho) {
    var c = document.createElement('canvas');
    c.width = c.height = tamanho;
    var g = c.getContext('2d');
    var m = tamanho / 2;
    var grad = g.createRadialGradient(m, m, 0, m, m, m);
    grad.addColorStop(0.0, 'rgba(255, 250, 240, 0.36)');
    grad.addColorStop(0.5, 'rgba(235, 242, 255, 0.18)');
    grad.addColorStop(0.85, 'rgba(220, 234, 255, 0.05)');
    grad.addColorStop(1.0, 'rgba(220, 234, 255, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, tamanho, tamanho);
    return c;
  }

  function criarSpriteCristal(tamanho) {
    var c = document.createElement('canvas');
    c.width = c.height = tamanho;
    var g = c.getContext('2d');
    var m = tamanho / 2;
    var R = m * 0.82;

    /* Halo suave por trás do cristal */
    var halo = g.createRadialGradient(m, m, 0, m, m, m);
    halo.addColorStop(0.0, 'rgba(255, 253, 246, 0.38)');
    halo.addColorStop(0.55, 'rgba(226, 238, 255, 0.10)');
    halo.addColorStop(1.0, 'rgba(226, 238, 255, 0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, tamanho, tamanho);

    /* Estrela hexagonal simétrica (6 braços com ramos a 60°) */
    g.translate(m, m);
    g.strokeStyle = 'rgba(255, 254, 250, 0.92)';
    g.lineCap = 'round';
    g.lineWidth = Math.max(1.2, tamanho * 0.036);

    for (var k = 0; k < 6; k++) {
      g.save();
      g.rotate((k * Math.PI) / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -R);
      /* Primeiro par de ramos */
      g.moveTo(0, -R * 0.48);
      g.lineTo(-R * 0.24, -R * 0.70);
      g.moveTo(0, -R * 0.48);
      g.lineTo(R * 0.24, -R * 0.70);
      /* Segundo par de ramos, mais perto da ponta */
      g.moveTo(0, -R * 0.74);
      g.lineTo(-R * 0.15, -R * 0.88);
      g.moveTo(0, -R * 0.74);
      g.lineTo(R * 0.15, -R * 0.88);
      g.stroke();
      g.restore();
    }

    /* Miolo luminoso */
    g.fillStyle = 'rgba(255, 255, 255, 0.95)';
    g.beginPath();
    g.arc(0, 0, Math.max(1.2, tamanho * 0.05), 0, Math.PI * 2);
    g.fill();
    return c;
  }

  function iniciar() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var canvas = document.createElement('canvas');
    canvas.className = 'hero__neve';
    canvas.setAttribute('aria-hidden', 'true');
    hero.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var spFloco = criarSpriteFloco(32);
    var spBokeh = criarSpriteBokeh(64);
    var spCristal = criarSpriteCristal(48);

    var largura = 0, altura = 0, flocos = [];
    var rodando = false, visivel = true, quadro = 0, ultimo = 0, tempo = 0;
    var ventoAlvo = 0, ventoMouse = 0;

    function novoFloco(noTopo) {
      var u = Math.random();
      var camada, tipo, raio, vy, alfa, velAng = 0;

      if (u < 0.52) {
        /* Camada 0: névoa distante, lenta e delicada */
        camada = 0;
        tipo = 'floco';
        raio = 1.4 + Math.random() * 1.6;
        vy = 13 + Math.random() * 12;
        alfa = 0.20 + Math.random() * 0.24;
      } else if (u < 0.88) {
        /* Camada 1: plano médio com flocos suaves e alguns cristais */
        camada = 1;
        tipo = Math.random() < 0.24 ? 'cristal' : 'floco';
        raio = tipo === 'cristal'
          ? 4.6 + Math.random() * 3.2
          : 2.6 + Math.random() * 2.2;
        vy = 24 + Math.random() * 16;
        alfa = tipo === 'cristal'
          ? 0.42 + Math.random() * 0.32
          : 0.36 + Math.random() * 0.34;
        velAng = (Math.random() - 0.5) * 0.7;
      } else {
        /* Camada 2: primeiro plano com bokeh suave ou cristal maior */
        camada = 2;
        tipo = Math.random() < 0.30 ? 'cristal' : 'bokeh';
        raio = tipo === 'bokeh'
          ? 8.5 + Math.random() * 7.5
          : 6.5 + Math.random() * 3.5;
        vy = 36 + Math.random() * 18;
        alfa = tipo === 'bokeh'
          ? 0.24 + Math.random() * 0.22
          : 0.52 + Math.random() * 0.26;
        velAng = (Math.random() - 0.5) * 0.55;
      }

      return {
        x: Math.random() * largura,
        y: noTopo ? -raio * 2 - Math.random() * 24 : Math.random() * altura,
        r: raio,
        vy: vy,
        camada: camada,
        tipo: tipo,
        fase: Math.random() * Math.PI * 2,
        freq: 0.35 + Math.random() * 0.55,
        osc: (3 + Math.random() * 7) * (0.5 + camada * 0.45),
        ang: Math.random() * Math.PI * 2,
        velAng: velAng,
        alfa: alfa,
        cintila: Math.random() * Math.PI * 2
      };
    }

    function medir() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      largura = hero.clientWidth;
      altura = hero.clientHeight;
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* Densidade leve e equilibrada: ~1 partícula por 11.500 px², entre 28 e 115. */
      var alvo = Math.max(28, Math.min(115, Math.round(largura * altura / 11500)));
      while (flocos.length < alvo) flocos.push(novoFloco(false));
      flocos.length = alvo;
    }

    function passo(t) {
      var dt = ultimo ? Math.min((t - ultimo) / 1000, 0.05) : 0;
      ultimo = t;
      tempo += dt;

      /* Suaviza a pequena influência do ponteiro na brisa */
      ventoMouse += (ventoAlvo - ventoMouse) * Math.min(1, dt * 2.5);
      /* Brisa orgânica lenta compartilhada por todos os flocos */
      var brisa = Math.sin(tempo * 0.23) * 11 + Math.sin(tempo * 0.57) * 4.5 + ventoMouse;

      ctx.clearRect(0, 0, largura, altura);

      var faixaTopo = altura * 0.10;
      var faixaBase = altura * 0.80;
      var alturaBase = Math.max(1, altura - faixaBase);

      for (var i = 0; i < flocos.length; i++) {
        var f = flocos[i];
        var escalaVento = 0.42 + f.camada * 0.48;
        f.fase += f.freq * dt;
        f.y += f.vy * dt;
        f.x += (brisa * escalaVento + Math.cos(f.fase) * f.osc) * dt;
        f.ang += f.velAng * dt;

        /* Envolve horizontalmente para nunca abrir clareira contra o vento */
        var margem = f.r * 2 + 6;
        if (f.x > largura + margem) f.x = -margem;
        else if (f.x < -margem) f.x = largura + margem;

        if (f.y - f.r * 2 > altura) {
          flocos[i] = f = novoFloco(true);
        }

        /* Entrada e saída suaves nas bordas verticais */
        var fade = 1;
        if (f.y < faixaTopo) fade = Math.max(0, (f.y + f.r * 2) / (faixaTopo + f.r * 2));
        else if (f.y > faixaBase) fade = Math.max(0, 1 - (f.y - faixaBase) / alturaBase);

        var brilho = f.tipo === 'cristal'
          ? 0.84 + 0.16 * Math.sin(tempo * 1.8 + f.cintila)
          : 1;
        var a = f.alfa * fade * brilho;
        if (a <= 0.01) continue;

        ctx.globalAlpha = a;
        var tam = f.r * 2;

        if (f.tipo === 'cristal') {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.ang);
          ctx.drawImage(spCristal, -f.r, -f.r, tam, tam);
          ctx.restore();
        } else if (f.tipo === 'bokeh') {
          ctx.drawImage(spBokeh, f.x - f.r, f.y - f.r, tam, tam);
        } else {
          ctx.drawImage(spFloco, f.x - f.r, f.y - f.r, tam, tam);
        }
      }

      ctx.globalAlpha = 1;
      quadro = requestAnimationFrame(passo);
    }

    function atualizar() {
      var deveRodar = visivel && !document.hidden;
      if (deveRodar && !rodando) {
        rodando = true;
        ultimo = 0;
        quadro = requestAnimationFrame(passo);
      } else if (!deveRodar && rodando) {
        rodando = false;
        cancelAnimationFrame(quadro);
      }
    }

    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || !largura) return;
      var nx = (e.clientX / largura) * 2 - 1;
      ventoAlvo = nx * 14;
    }, { passive: true });
    hero.addEventListener('pointerleave', function () {
      ventoAlvo = 0;
    }, { passive: true });

    medir();
    new ResizeObserver(medir).observe(hero);
    new IntersectionObserver(function (entradas) {
      visivel = entradas[0].isIntersecting;
      atualizar();
    }).observe(hero);
    document.addEventListener('visibilitychange', atualizar);
    atualizar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
