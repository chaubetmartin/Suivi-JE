// Gère l'appartenance aux services, les boutons membres
// et les fichiers déposés par chaque membre.
// L'id de chaque carte ".content-card" sert de clé du pôle.

export async function activerPoles(supabase, session) {
  const user = session.user

  // 1) Nom affiché sur le bouton membre (demandé une seule fois)
  const { data: monProfil } = await supabase
    .from('profils').select('nom_prenom').eq('id', user.id).maybeSingle()

  if (!monProfil?.nom_prenom) {
    const nom = prompt('Quel nom afficher sur votre bouton membre ?')
    if (nom && nom.trim()) {
      await supabase.from('profils').upsert({ id: user.id, nom_prenom: nom.trim() })
    }
  }

  // 2) Enregistre automatiquement les services de la page dans la table "poles"
  const cartes = Array.from(document.querySelectorAll('.services-layout > .content-card'))
  const { error: errPoles } = await supabase.from('poles').upsert(
    cartes.map((c) => ({
      cle: c.id,
      nom: c.querySelector('h2')?.textContent.trim() || c.id
    })),
    { onConflict: 'cle', ignoreDuplicates: true }
  )
  if (errPoles) alert('Impossible de préparer les pôles : ' + errPoles.message)

  // 3) Fichiers de chaque membre
  let zones = []   // { conteneur, userId } : une zone par sous-onglet membre

  const nomFichier = (chemin) => chemin.split('/').pop().replace(/^\d+-/, '')

  async function rafraichirFichiers() {
    const { data: fichiers, error } = await supabase
      .from('fichiers')
      .select('id, id_utilisateur, chemin_stockage, modifie_le')
      .order('modifie_le', { ascending: false })
    if (error) return console.error('Fichiers indisponibles :', error.message)
    zones.forEach((zone) => dessinerFichiers(zone, fichiers ?? []))
  }

  function dessinerFichiers(zone, fichiers) {
    const estMoi = zone.userId === user.id
    const miens = fichiers.filter((f) => f.id_utilisateur === zone.userId)
    zone.conteneur.innerHTML = ''

    // Dépôt de fichier : uniquement dans son propre sous-onglet
    if (estMoi) {
      const label = document.createElement('label')
      label.className = 'depot'
      label.textContent = 'Déposer un fichier : '
      const input = document.createElement('input')
      input.type = 'file'
      input.onchange = async () => {
        const file = input.files[0]
        if (!file) return
        const chemin = `${user.id}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, '_')}`
        const { error } = await supabase.storage.from('documents').upload(chemin, file)
        if (error) return alert('Envoi impossible : ' + error.message)
        const { error: err2 } = await supabase.from('fichiers').insert({ chemin_stockage: chemin })
        if (err2) return alert('Enregistrement impossible : ' + err2.message)
        rafraichirFichiers()
      }
      label.append(input)
      zone.conteneur.append(label)
    }

    const ul = document.createElement('ul')
    ul.className = 'liste-fichiers'

    if (!miens.length) {
      const vide = document.createElement('li')
      vide.textContent = 'Aucun fichier déposé.'
      ul.append(vide)
    }

    miens.forEach((f) => {
      const li = document.createElement('li')

      const a = document.createElement('a')
      a.href = '#'
      a.textContent = nomFichier(f.chemin_stockage)
      a.onclick = async (e) => {
        e.preventDefault()
        const fenetre = window.open('', '_blank')
        const { data, error } = await supabase.storage
          .from('documents').createSignedUrl(f.chemin_stockage, 300)
        if (error || !data) {
          fenetre?.close()
          return alert('Fichier introuvable.')
        }
        if (fenetre) fenetre.location.href = data.signedUrl
        else location.href = data.signedUrl
      }
      li.append(a)

      if (estMoi) {
        const sup = document.createElement('button')
        sup.type = 'button'
        sup.className = 'supprimer-fichier'
        sup.textContent = 'Supprimer'
        sup.onclick = async () => {
          if (!confirm('Supprimer ce fichier ?')) return
          await supabase.storage.from('documents').remove([f.chemin_stockage])
          const { error } = await supabase.from('fichiers').delete().eq('id', f.id)
          if (error) return alert('Suppression impossible : ' + error.message)
          rafraichirFichiers()
        }
        li.append(' ', sup)
      }

      ul.append(li)
    })

    zone.conteneur.append(ul)
  }

  // 4) Membres de chaque service et bouton "Me rattacher / Me retirer"
  async function charger() {
    zones = []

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

      // Boutons membres
      liste.innerHTML = ''
      membres.forEach((a) => {
        const b = document.createElement('button')
        b.type = 'button'
        b.className = 'action-btn'
        b.textContent = noms[a.user_id] ?? 'Membre'
        liste.append(b)
      })

      // Construit les sous-onglets (fonction de onglets.js / main.js)
      window.buildMemberTabs?.(liste)

      // Remplit le panneau de chaque membre avec ses fichiers
      membres.forEach((a, i) => {
        const panneau = document.getElementById(`${carte.id}-member-${i + 1}`)
        if (!panneau) return
        panneau.querySelector('p')?.remove()   // texte d'attente par défaut
        const conteneur = document.createElement('div')
        conteneur.className = 'fichiers-membre'
        panneau.append(conteneur)
        zones.push({ conteneur, userId: a.user_id })
      })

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
          : await supabase.from('adhesions').insert({ pole_id: pole.id })
        if (error) return alert('Action impossible : ' + error.message)
        charger()
      }
    }

    await rafraichirFichiers()
  }

  await charger()
}
