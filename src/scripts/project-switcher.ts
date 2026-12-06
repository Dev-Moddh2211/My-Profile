interface ProjectPreview {
  image: string;
  fallback: string;
  lqip: string;
  aspectRatio: string;
  alt: string;
}

interface ProjectInfo {
  slug: string;
  title: string;
  summary: string;
  period: string;
  stack: string[];
  metrics: { label: string; status: 'confirmed' | 'pending' }[];
  preview?: ProjectPreview;
  links: { caseStudy: string; repo?: string; live?: string };
}

export function initProjectSwitcher(): void {
  const root = document.querySelector<HTMLElement>('[data-project-switcher]');
  const panel = root?.querySelector<HTMLElement>('[data-switcher-panel]');
  const stage = root?.querySelector<HTMLElement>('[data-switcher-stage]');
  const options = Array.from(
    root?.querySelectorAll<HTMLAnchorElement>('[data-project-option]') ?? []
  );
  const wash = root?.querySelector<HTMLElement>('[data-active-wash]');
  const frame = root?.querySelector<HTMLElement>('[data-project-frame]');
  const screen = root?.querySelector<HTMLElement>('[data-project-screen]');
  const copy = root?.querySelector<HTMLElement>('[data-switcher-copy-panel]');
  if (
    !root ||
    !panel ||
    !stage ||
    !wash ||
    !frame ||
    !screen ||
    !copy ||
    options.length === 0
  )
    return;

  const getInfo = (option: HTMLAnchorElement): ProjectInfo | null => {
    try {
      return JSON.parse(option.dataset.projectInfo ?? '') as ProjectInfo;
    } catch {
      return null;
    }
  };

  let activeSlug = panel.dataset.activeSlug ?? '';
  let hoverTimer = 0;
  let near = false;
  const mobileQuery = window.matchMedia('(max-width: 899px)');

  const movePanel = (slug: string) => {
    if (mobileQuery.matches) {
      const slot = root.querySelector<HTMLElement>(
        `[data-mobile-slot="${CSS.escape(slug)}"]`
      );
      if (slot && panel.parentElement !== slot) slot.append(panel);
      root.classList.add('is-accordion');
    } else {
      if (panel.parentElement !== stage) stage.append(panel);
      root.classList.remove('is-accordion');
    }
  };

  const updateWash = (option: HTMLAnchorElement) => {
    const item = option.closest<HTMLElement>('[data-switcher-item]');
    if (!item) return;
    const y = item.offsetTop + option.offsetTop;
    wash.style.transform = `translate3d(0, ${y}px, 0) scaleY(${option.offsetHeight / 64})`;
  };

  const setOptionalLink = (selector: string, href?: string) => {
    const oldLink = panel.querySelector<HTMLAnchorElement>(selector);
    if (!href) {
      oldLink?.remove();
      return;
    }
    if (oldLink) {
      oldLink.href = href;
      return;
    }
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.dataset[selector === '[data-project-repo]' ? 'projectRepo' : 'projectLive'] = '';
    link.textContent = selector === '[data-project-repo]' ? 'Repo ↗' : 'Live ↗';
    panel.querySelector('.switcher-links')?.append(link);
  };

  const updatePreview = async (info: ProjectInfo) => {
    screen.dataset.active = 'false';
    if (!info.preview) {
      screen.replaceChildren();
      const placeholder = document.createElement('div');
      placeholder.className = 'project-preview-empty';
      const kind = document.createElement('span');
      kind.className = 'mono';
      kind.textContent =
        options
          .find((item) => item.dataset.projectOption === info.slug)
          ?.querySelector('.switcher-copy > span')?.textContent ?? '';
      const title = document.createElement('strong');
      title.textContent = info.title;
      const subtitle = document.createElement('span');
      subtitle.textContent = info.summary;
      placeholder.append(kind, title, subtitle);
      screen.append(placeholder);
      screen.style.removeProperty('--project-vt-name');
      screen.dataset.active = 'true';
      return;
    }

    const incoming = new Image();
    incoming.src = info.preview.fallback;
    try {
      await incoming.decode();
    } catch {
      // Keep the outgoing preview if the image cannot be decoded.
      return;
    }
    if (activeSlug !== info.slug) return;

    const picture = document.createElement('picture');
    picture.style.backgroundImage = `url("${info.preview.lqip}")`;
    const source = document.createElement('source');
    source.srcset = info.preview.image;
    source.type = 'image/avif';
    const image = document.createElement('img');
    image.src = info.preview.fallback;
    image.alt = info.preview.alt;
    image.width = 960;
    image.height = 600;
    image.decoding = 'async';
    image.loading = 'eager';
    image.fetchPriority = 'low';
    image.style.viewTransitionName = `project-image-${info.slug}`;
    image.classList.add('is-loaded');
    picture.append(source, image);
    screen.replaceChildren(picture);
    screen.style.setProperty('--project-vt-name', `project-preview-${info.slug}`);
    screen.classList.add('is-panning');
    screen.dataset.active = 'true';
    screen.dataset.near = String(near);
  };

  const updatePanel = (info: ProjectInfo) => {
    const title = panel.querySelector<HTMLElement>('[data-project-title]');
    const frameTitle = panel.querySelector<HTMLElement>('[data-project-frame-title]');
    const summary = panel.querySelector<HTMLElement>('[data-project-summary]');
    const caseLink = panel.querySelector<HTMLAnchorElement>('[data-project-case-link]');
    const period = panel.querySelector<HTMLElement>('.switcher-panel-heading > span');
    if (title) {
      title.textContent = info.title;
      title.style.viewTransitionName = `project-title-${info.slug}`;
    }
    if (frameTitle) frameTitle.textContent = info.title;
    if (summary) summary.textContent = info.summary;
    if (caseLink) caseLink.href = info.links.caseStudy;
    if (period) period.textContent = info.period;

    const metrics = panel.querySelector<HTMLElement>('[data-project-metrics]');
    metrics?.replaceChildren(
      ...info.metrics.map((metric) => {
        const chip = document.createElement('li');
        chip.className = 'mono-badge';
        chip.textContent = metric.label;
        return chip;
      })
    );
    const stack = panel.querySelector<HTMLElement>('[data-project-stack]');
    const shownStack = info.stack.slice(0, 6);
    const stackNodes = shownStack.map((label) => {
      const chip = document.createElement('li');
      chip.className = 'mono-badge';
      chip.textContent = label;
      return chip;
    });
    if (info.stack.length > 6) {
      const more = document.createElement('li');
      more.className = 'mono-badge';
      more.textContent = `+${info.stack.length - 6}`;
      stackNodes.push(more);
    }
    stack?.replaceChildren(...stackNodes);
    setOptionalLink('[data-project-repo]', info.links.repo);
    setOptionalLink('[data-project-live]', info.links.live);
  };

  const activate = async (option: HTMLAnchorElement) => {
    const info = getInfo(option);
    if (!info || info.slug === activeSlug) return;
    activeSlug = info.slug;
    options.forEach((item) => {
      const selected = item === option;
      item.classList.toggle('is-active', selected);
      if (selected) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    updateWash(option);
    movePanel(info.slug);
    frame.classList.add('is-loading');
    const incoming = info.preview ? new Image() : null;
    if (incoming && info.preview) {
      incoming.src = info.preview.fallback;
      try {
        await incoming.decode();
      } catch {
        frame.classList.remove('is-loading');
        return;
      }
    }
    if (activeSlug !== info.slug) return;
    copy.classList.add('is-changing');
    await new Promise((resolve) => window.setTimeout(resolve, 90));
    updatePanel(info);
    await updatePreview(info);
    panel.dataset.activeSlug = info.slug;
    frame.classList.remove('is-loading');
    window.requestAnimationFrame(() => copy.classList.remove('is-changing'));
  };

  options.forEach((option) => {
    option.addEventListener('click', (event) => {
      event.preventDefault();
      void activate(option);
    });
    option.addEventListener('focus', () => void activate(option));
    option.addEventListener('pointerenter', () => {
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => void activate(option), 90);
    });
    option.addEventListener('pointerleave', () => window.clearTimeout(hoverTimer));
    option.addEventListener('keydown', (event) => {
      const index = options.indexOf(option);
      let target: HTMLAnchorElement | undefined;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight')
        target = options[(index + 1) % options.length];
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft')
        target = options[(index - 1 + options.length) % options.length];
      else if (event.key === 'Home') target = options[0];
      else if (event.key === 'End') target = options.at(-1);
      if (target) {
        event.preventDefault();
        target.focus();
      }
    });
  });

  movePanel(activeSlug || options[0].dataset.projectOption || '');
  const currentlyHovered = options.find((option) => option.matches(':hover'));
  if (currentlyHovered) void activate(currentlyHovered);

  movePanel(activeSlug);
  const initial = options.find((option) => option.dataset.projectOption === activeSlug);
  if (initial) updateWash(initial);

  const onViewportChange = () => movePanel(activeSlug);
  mobileQuery.addEventListener('change', onViewportChange);
  const visibility = new IntersectionObserver(
    (entries) => {
      near = entries.some((entry) => entry.isIntersecting);
      screen.dataset.near = String(near);
    },
    { rootMargin: '160px 0px' }
  );
  visibility.observe(root);

  root.addEventListener('pointermove', (event) => {
    if (
      !window.matchMedia('(pointer: fine)').matches ||
      document.documentElement.dataset.motion === 'reduced'
    )
      return;
    const rect = frame.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
    frame.style.setProperty('--tilt-x', `${y.toFixed(2)}deg`);
    frame.style.setProperty('--tilt-y', `${x.toFixed(2)}deg`);
  });
  root.addEventListener('pointerleave', () => {
    frame.style.setProperty('--tilt-x', '0deg');
    frame.style.setProperty('--tilt-y', '0deg');
  });
}
