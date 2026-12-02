// Gère l'appartenance des utilisateurs connectés aux services (onglets).
// Utilise l'id de chaque carte ".content-card" comme clé du pôle.

export async function activerPoles(supabase, session) {
  const user = session.user
  const cartes = Array.from(document.querySelectorAll('.services-layout > .content-card'))

  function bloquerChoix(message) {
    cartes.forEach((carte) => {
      const bouton = carte.querySelector('.rejoindre')
      if (bouton) {
        bouton.disabled = true
        bouton.title = message
      }
    })
    alert(message)
  }

  // 1) Nom affiché sur le bouton membre (demandé une seule fois)
  const { data: monProfil, error: erreurProfil } = await supabase
    .from('profils').select('nom_prenom').eq('id', user.id).maybeSingle()

  if (erreurProfil) {
    alert('Impossible de charger votre profil : ' + erreurProfil.message)
  }

  if (!monProfil?.nom_prenom) {
    const nom = prompt('Comment voulez-vous être appelé ?')
    if (nom && nom.trim()) {
      const { error } = await supabase.from('profils').upsert({ id: user.id, nom_prenom: nom.trim() })
      if (error) alert('Impossible d’enregistrer votre nom : ' + error.message)
    }
  }

  // 2) Enregistre automatiquement les services de la page dans la table "poles"
  const { error: erreurPoles } = await supabase.from('poles').upsert(
    cartes.map((c) => ({
      cle: c.id,
      nom: c.querySelector('h2')?.textContent.trim() || c.id
    })),
    { onConflict: 'cle', ignoreDuplicates: true }
  )
  if (erreurPoles) {
    bloquerChoix('Impossible de préparer les pôles : ' + erreurPoles.message)
    return
  }

  // 3) Affiche les membres de chaque service et le bouton "Me rattacher / Me retirer"
  async function charger() {
    const [resultatPoles, resultatAdhesions, resultatProfils] = await Promise.all([
      supabase.from('poles').select('id, cle'),
      supabase.from('adhesions').select('pole_id, user_id, cree_le').order('cree_le'),
      supabase.from('profils').select('id, nom_prenom')
    ])
    const erreurChargement = resultatPoles.error || resultatAdhesions.error || resultatProfils.error
    if (erreurChargement) {
      bloquerChoix('Impossible de charger les pôles : ' + erreurChargement.message)
      return
    }

    const poles = resultatPoles.data ?? []
    const adhesions = resultatAdhesions.data ?? []
    const profils = resultatProfils.data ?? []
    const noms = Object.fromEntries((profils ?? []).map((p) => [p.id, p.nom_prenom || 'Membre']))

    for (const carte of cartes) {
      const pole = poles.find((p) => p.cle === carte.id)
      const liste = carte.querySelector('.member-actions')
      let bouton = carte.querySelector('.rejoindre')
      if (!bouton) {
        bouton = document.createElement('button')
        bouton.type = 'button'
        bouton.className = 'rejoindre action-btn'
        liste?.before(bouton)
      }
      if (!pole || !liste) {
        bouton.disabled = true
        bouton.title = 'Ce pôle ne peut pas être chargé.'
        continue
      }

      const membres = adhesions.filter((a) => a.pole_id === pole.id)
      const dejaMembre = membres.some((a) => a.user_id === user.id)

      // Boutons membres (remplacent ceux écrits en dur dans le HTML)
      liste.innerHTML = ''
      membres.forEach((a) => {
        const b = document.createElement('button')
        b.type = 'button'
        b.className = 'action-btn'
        b.textContent = noms[a.user_id] ?? 'Membre'
        liste.append(b)
      })
      window.buildMemberTabs?.(liste)

      // Bouton pour se rattacher / se retirer
      bouton.textContent = dejaMembre ? 'Me retirer' : 'Me rattacher'
      bouton.disabled = false
      bouton.title = ''
      bouton.onclick = async () => {
        bouton.disabled = true
        const { error } = dejaMembre
          ? await supabase.from('adhesions').delete().eq('pole_id', pole.id).eq('user_id', user.id)
          : await supabase.from('adhesions').insert({ pole_id: pole.id, user_id: user.id })
        if (error) {
          bouton.disabled = false
          return alert('Action impossible : ' + error.message)
        }
        await charger()
      }
    }
  }

  await charger()
}
