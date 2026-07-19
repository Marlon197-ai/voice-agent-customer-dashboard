import { render, screen, fireEvent } from '@testing-library/react'
import { RecentCalls } from './RecentCalls'
import type { Conversation } from '../api/types'

const DAY = 86400
const newest = 1_000_000
const conversations: Conversation[] = [
  { conversationId: 'now', callDurationSecs: 30, cost: 0, callSuccessful: 'success', startTimeUnixSecs: newest, transcriptSummary: 'Heutiger Anruf.' },
  { conversationId: '3d', callDurationSecs: 30, cost: 0, callSuccessful: 'failure', startTimeUnixSecs: newest - 3 * DAY, transcriptSummary: 'Anruf vor drei Tagen.' },
]

test('Standard "Wöchentlich" zeigt alle Anrufe der Woche mit Zusammenfassung', () => {
  render(<RecentCalls conversations={conversations} />)
  expect(screen.getByText('Heutiger Anruf.')).toBeInTheDocument()
  expect(screen.getByText('Anruf vor drei Tagen.')).toBeInTheDocument()
})

test('Umschalten auf "Täglich" filtert auf die letzten 24 h', () => {
  render(<RecentCalls conversations={conversations} />)
  fireEvent.click(screen.getByRole('button', { name: 'Täglich' }))
  expect(screen.getByText('Heutiger Anruf.')).toBeInTheDocument()
  expect(screen.queryByText('Anruf vor drei Tagen.')).not.toBeInTheDocument()
})
