import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'

export function useBusinessId() {
  const [businessId, setBusinessId] = useState(null)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data, error } = await supabase
        .from('users')
        .select('business_id')
        .eq('id', user.id)
        .single()
      if (error) return console.error(error)
      setBusinessId(data.business_id)
    })
  }, [])

  return businessId
}
