// Gère l'appartenance des utilisateurs connectés aux services (onglets).
// Utilise l'id de chaque carte ".content-card" comme clé du pôle.

export async function activerPoles(supabase, session) {
  const user = session.user

  // 1) Nom affiché sur le bouton membre (demandé une seule fois)
  const { data: monProfil } = await supabase
    .from('profils').select('nom_prenom').eq('id', user.id).maybeSingle()

  if (!monProfil?.nom_prenom) {
    const nom = prompt('Comment voulez-vous être appelé ?')
    if (nom && nom.trim()) {
      await supabase.from('profils').upsert({ id: user.id, nom_prenom: nom.trim() })
    }
  }

  // 2) Enregistre automatiquement les services de la page dans la table "poles"
  const cartes = Array.from(document.querySelectorAll('.services-layout > .content-card'))
  await supabase.from('poles').upsert(
    cartes.map((c) => ({
      cle: c.id,
      nom: c.querySelector('h2')?.textContent.trim() || c.id
    })),
    { onConflict: 'cle', ignoreDuplicates: true }
  )

  // 3) Affiche les membres de chaque service et le bouton "Me rattacher / Me retirer"
  async function charger() {
    const [{ data: poles }, { data: adhesions }, { data: profils }] = await Promise.all([
      supabase.from('poles').select('id, cle'),
      supabase.from('adhesions').select('pole_id, user_id, cree_le').order('cree_le'),
      supabase.from('profils').select('id, nom_prenom')
    ])
    const noms = Object.fromEntries((profils ?? []).map((p) => [p.id, p.nom_prenom || 'Membre']))

    for (const carte of cartes) {
      const pole = poles?.find((p) => p.cle === carte.id)
      const liste = carte.querySelector('.member-actions')
      if (!pole || !liste) continue

      const membres = (adhesions ?? []).filter((a) => a.pole_id === pole.id)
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
      let bouton = carte.querySelector('.rejoindre')
      if (!bouton) {
        bouton = document.createElement('button')
        bouton.type = 'button'
        bouton.className = 'rejoindre'
        liste.before(bouton)
      }
      bouton.textContent = dejaMembre ? 'Me retirer' : 'Me rattacher'
      bouton.onclick = async () => {
        const { error } = dejaMembre
          ? await supabase.from('adhesions').delete().eq('pole_id', pole.id).eq('user_id', user.id)
          : await supabase.from('adhesions').insert({ pole_id: pole.id, user_id: user.id })
        if (error) return alert('Action impossible : ' + error.message)
        charger()
      }
    }
  }

  await charger()
}
