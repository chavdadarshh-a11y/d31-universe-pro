import { useState } from 'react'
import { Header } from '../components/ui'
import { SearchBox } from '../components/SearchBox'
import { SplitWorkoutCard } from '../components/SplitWorkoutCard'
import { useT } from '../i18n'
import { KnowledgeGrid } from './Knowledge'

/** Client library (t275u): every post numbered after #600 (client coaching videos), in the same mosaic / list as Knowledge. */
export function ClientLibrary() {
  const t = useT()
  const [q, setQ] = useState('')
  return (
    <div data-testid="client-library">
      <Header title={t('clientLib')} sub={t('clientLibSub')} back="#/knowledge" />
      <SearchBox wrapClass="mb-3" testid="client-search" placeholder={t('clientLibSearchPh')} value={q} onValue={setQ} />
      <SplitWorkoutCard query={q} className="mb-3" />
      <KnowledgeGrid query={q} mosaic scope="client" />
    </div>
  )
}
