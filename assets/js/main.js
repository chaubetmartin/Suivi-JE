const tabs = Array.from(document.querySelectorAll('.tabs > .tab'));
const panels = Array.from(document.querySelectorAll('.services-layout > .content-card'));

function selectTab(tab) {
  let selectedPanel;

  tabs.forEach((item) => {
    const isSelected = item === tab;
    item.setAttribute('aria-selected', String(isSelected));
    item.tabIndex = isSelected ? 0 : -1;
  });

  panels.forEach((panel) => {
    panel.classList.remove('has-selected-member');
    panel.hidden = panel.id !== tab.getAttribute('aria-controls');

    if (!panel.hidden) {
      selectedPanel = panel;
    }
  });

  selectedPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    let nextIndex;

    if (event.key === 'ArrowDown') {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    tabs[nextIndex].focus();
    selectTab(tabs[nextIndex]);
  });
});

// Construit (ou reconstruit) les sous-onglets "membres" d'un service.
// Appelée au chargement, puis par poles.js quand la liste des membres change.
function buildMemberTabs(tabList) {
  const servicePanel = tabList.closest('.content-card');
  const memberTabs = Array.from(tabList.querySelectorAll('.action-btn'));
  const memberPanels = [];

  // Nettoie une éventuelle construction précédente
  servicePanel.querySelector('.member-panels')?.remove();
  servicePanel.classList.remove('has-selected-member');

  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', `Membres de ${servicePanel.querySelector('h2').textContent.trim()}`);
  tabList.setAttribute('aria-orientation', 'horizontal');

  const memberPanelContainer = document.createElement('div');
  memberPanelContainer.className = 'member-panels';
  tabList.after(memberPanelContainer);

  memberTabs.forEach((tab, index) => {
    const panelId = `${servicePanel.id}-member-${index + 1}`;
    const isSelected = index === 0;
    const memberPanel = document.createElement('div');

    tab.id = `${panelId}-tab`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panelId);
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;

    memberPanel.id = panelId;
    memberPanel.className = 'member-panel';
    memberPanel.setAttribute('role', 'tabpanel');
    memberPanel.setAttribute('aria-labelledby', tab.id);
    memberPanel.tabIndex = 0;
    memberPanel.hidden = !isSelected;

    const heading = document.createElement('h3');
    heading.textContent = tab.textContent.trim();

    const content = document.createElement('p');
    content.textContent = 'Le contenu de ce sous-onglet peut être ajouté ici.';

    memberPanel.append(heading, content);
    memberPanelContainer.appendChild(memberPanel);
    memberPanels.push(memberPanel);

    tab.addEventListener('click', () => {
      servicePanel.classList.add('has-selected-member');

      memberTabs.forEach((item, itemIndex) => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        memberPanels[itemIndex].hidden = !selected;
      });
    });

    tab.addEventListener('keydown', (event) => {
      let nextIndex;

      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % memberTabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + memberTabs.length) % memberTabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = memberTabs.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      memberTabs[nextIndex].focus();
      memberTabs[nextIndex].click();
    });
  });
}

document.querySelectorAll('.member-actions').forEach(buildMemberTabs);

// Rend la fonction accessible à poles.js
window.buildMemberTabs = buildMemberTabs;