<script lang="ts">
  import { useQueryClient } from '@tanstack/svelte-query'
  import { isAuthenticated } from '$lib/api'
  import { useClientConfig } from '$lib/query/config'
  import { queryKeys } from '$lib/query/keys'
  import Button from '$lib/ui/button.svelte'
  import Card from '$lib/ui/card.svelte'

  const queryClient = useQueryClient()
  const configQuery = useClientConfig()
  const startTime = $derived(configQuery.data?.startTime ?? 0)

  let now = $state(Date.now())
  let invalidated = false

  $effect(() => {
    if (startTime <= 0) return
    const interval = setInterval(() => {
      now = Date.now()
      if (!invalidated && now >= startTime) {
        invalidated = true
        queryClient.invalidateQueries({ queryKey: queryKeys.fullLeaderboard })
        queryClient.invalidateQueries({ queryKey: queryKeys.challenges })
        queryClient.invalidateQueries({ queryKey: queryKeys.clientConfig })
      }
    }, 1000)
    return () => clearInterval(interval)
  })
</script>

<ctf-not-started>
  <Card
    title="CTF not started"
    description="The competition has not started yet. Check back soon!"
  >
    {#if !isAuthenticated()}
      <Button href="/login">Login</Button>
    {/if}
  </Card>
</ctf-not-started>

<style>
  ctf-not-started {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    padding: var(--space-s);

    :global(ui-card) {
      inline-size: 100%;
      max-inline-size: 28rem;
    }

    :global(a) {
      inline-size: 100%;
    }
  }
</style>
