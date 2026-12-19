// All voice logic in one place (a Vue "composable"): join a room, hear the
// others, mute, see who is talking, leave. Components only call these
// functions and show the reactive state.
// LiveKit docs: https://docs.livekit.io/home/client/connect/
import { ref, shallowRef } from 'vue'
import { Room, RoomEvent, Track, type Participant } from 'livekit-client'

export type Person = {
  id: string
  name: string
  isMe: boolean
  isTalking: boolean
  isMuted: boolean
}

export function useVoiceRoom() {
  const room = shallowRef<Room | null>(null)
  const people = ref<Person[]>([])
  const status = ref<'idle' | 'connecting' | 'connected' | 'error'>('idle')
  const error = ref('')
  const muted = ref(false)
  // Browsers (especially iPhone Safari) may block sound until the user taps.
  const canPlayAudio = ref(true)

  // Rebuild the list of people from LiveKit's current state.
  function refresh() {
    const r = room.value
    if (!r) return (people.value = [])
    const all: Participant[] = [r.localParticipant, ...r.remoteParticipants.values()]
    people.value = all.map((p) => ({
      id: p.identity,
      name: p.name || p.identity,
      isMe: p === r.localParticipant,
      isTalking: p.isSpeaking,
      isMuted: !p.isMicrophoneEnabled,
    }))
  }

  async function join(roomName: string, myName: string) {
    status.value = 'connecting'
    error.value = ''
    try {
      // 1. Ask our server for a ticket (token).
      const query = new URLSearchParams({ room: roomName, name: myName })
      const res = await fetch(`/api/token?${query}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not get a token')

      // 2. Connect to LiveKit with it.
      const r = new Room()
      r.on(RoomEvent.TrackSubscribed, (track) => {
        // Someone's microphone arrived: play it through a hidden <audio>.
        if (track.kind === Track.Kind.Audio) document.body.appendChild(track.attach())
      })
        .on(RoomEvent.TrackUnsubscribed, (track) => track.detach().forEach((el) => el.remove()))
        .on(RoomEvent.ParticipantConnected, refresh)
        .on(RoomEvent.ParticipantDisconnected, refresh)
        .on(RoomEvent.ActiveSpeakersChanged, refresh)
        .on(RoomEvent.TrackMuted, refresh)
        .on(RoomEvent.TrackUnmuted, refresh)
        .on(RoomEvent.LocalTrackPublished, refresh)
        .on(RoomEvent.AudioPlaybackStatusChanged, () => (canPlayAudio.value = r.canPlaybackAudio))
        .on(RoomEvent.Disconnected, () => {
          room.value = null
          status.value = 'idle'
          refresh()
        })
      await r.connect(data.url, data.token)
      room.value = r
      canPlayAudio.value = r.canPlaybackAudio

      // 3. Turn on my microphone (the browser asks for permission).
      await r.localParticipant.setMicrophoneEnabled(true)
      muted.value = false
      status.value = 'connected'
      refresh()
    } catch (e) {
      status.value = 'error'
      error.value = (e as Error).message
      await room.value?.disconnect()
    }
  }

  // Called from a tap on "Enable sound": the tap lets the browser play audio.
  async function enableAudio() {
    await room.value?.startAudio()
    canPlayAudio.value = room.value?.canPlaybackAudio ?? true
  }

  async function toggleMute() {
    const r = room.value
    if (!r) return
    muted.value = !muted.value
    await r.localParticipant.setMicrophoneEnabled(!muted.value)
    refresh()
  }

  async function leave() {
    await room.value?.disconnect()
  }

  return { people, status, error, muted, canPlayAudio, join, enableAudio, toggleMute, leave }
}
