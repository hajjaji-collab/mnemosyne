import { describe, expect, it } from 'vitest'
import { createConfirmToken, hasWriteToken, verifyConfirmToken } from '@/lib/mcp/confirm'
import { currentExhibitionTool, getExhibitTool, leaveMemoryTool, planVisitTool, searchTool } from '@/lib/mcp/tools'

const SECRET = 'jeton-de-test-123'

describe('confirm token', () => {
  it('binds text, author and expiry', () => {
    const t = createConfirmToken(SECRET, 'Des forêts partout', 'Lina', 0)
    expect(verifyConfirmToken(SECRET, t, 'Des forêts partout', 'Lina', 60_000)).toBe(true)
    expect(verifyConfirmToken(SECRET, t, 'Des forêts partout !', 'Lina', 60_000)).toBe(false)
    expect(verifyConfirmToken(SECRET, t, 'Des forêts partout', undefined, 60_000)).toBe(false)
    expect(verifyConfirmToken(SECRET, t, 'Des forêts partout', 'Lina', 6 * 60_000)).toBe(false)
    expect(verifyConfirmToken('autre', t, 'Des forêts partout', 'Lina', 60_000)).toBe(false)
    expect(verifyConfirmToken(SECRET, 'n.importe.quoi', 'x', undefined, 0)).toBe(false)
  })
  it('checks the bearer token', () => {
    expect(hasWriteToken(`Bearer ${SECRET}`, SECRET)).toBe(true)
    expect(hasWriteToken('Bearer faux', SECRET)).toBe(false)
    expect(hasWriteToken(null, SECRET)).toBe(false)
    expect(hasWriteToken(`Bearer ${SECRET}`, undefined)).toBe(false)
  })
})

describe('MCP tools', () => {
  it('search and get return URLs', () => {
    const { results } = searchTool({ query: 'ciseaux génétiques' })
    expect(results[0]).toMatchObject({ slug: 'crispr-cas9', url: expect.stringContaining('/oeuvres/crispr-cas9') })
    expect(getExhibitTool({ slug: 'crispr-cas9' })).toMatchObject({ who: expect.stringContaining('Doudna') })
    expect(getExhibitTool({ slug: 'nope' })).toHaveProperty('error')
  })
  it('plans an ordered visit', () => {
    const plan = planVisitTool({ minutes: 10, interests: ['espace'] })
    expect(plan.steps.map((s) => s.step)).toEqual(plan.steps.map((_, i) => i + 1))
    expect(plan.steps.some((s) => s.room === 'Espace')).toBe(true)
  })
  it('knows the current exhibition', () => {
    const now = currentExhibitionTool(new Date('2026-12-04T07:30:00Z'))
    expect(now.minutesUntilClose).toBeGreaterThan(0)
    expect(now.exhibits.length).toBeGreaterThan(0)
  })
  it('leave_memory refuses without a token and previews before writing', async () => {
    expect((await leaveMemoryTool({ text: 'Un souvenir' }, { authorised: false, secret: SECRET })).status).toBe('unauthorized')
    const first = await leaveMemoryTool({ text: 'Un souvenir' }, { authorised: true, secret: SECRET, now: 0 })
    expect(first.status).toBe('preview')
    const bad = await leaveMemoryTool({ text: 'Autre texte', confirm_token: first.status === 'preview' ? first.confirm_token : '' }, { authorised: true, secret: SECRET, now: 1 })
    expect(bad.status).toBe('invalid')
    expect((await leaveMemoryTool({ text: 'va te faire foutre connard' }, { authorised: true, secret: SECRET })).status).toBe('invalid')
  })
})
