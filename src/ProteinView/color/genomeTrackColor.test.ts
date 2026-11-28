import { trackColorSetting } from './genomeTrackColor'
import { checkedColorSetting } from './setting'

const sge = checkedColorSetting({
  encoding: {
    color: {
      field: 'mean_score',
      scale: {
        type: 'threshold',
        domain: ['0'],
        range: ['#4f8fc6', '#c51b1b'],
        names: ['works', 'broken'],
      },
      legend: { title: 'p53 function score' },
    },
  },
  transform: [
    {
      type: 'lookup',
      from: { trackId: 'sge', filter: [{ field: 'FILTER', equal: 'PASS' }] },
      ops: [{ op: 'mean', field: 'score' }],
    },
  ],
})

describe('trackColorSetting', () => {
  it('- keeps the filter, colors and names of the same track over as many intervals', () => {
    expect(
      trackColorSetting(sge, { trackId: 'sge', stat: 'max', cuts: [0.5] }),
    ).toEqual({
      encoding: {
        color: {
          field: 'max_score',
          scale: {
            type: 'threshold',
            domain: ['0.5'],
            range: ['#4f8fc6', '#c51b1b'],
            names: ['works', 'broken'],
          },
          legend: { title: 'p53 function score' },
        },
      },
      transform: [
        {
          type: 'lookup',
          from: {
            trackId: 'sge',
            filter: [{ field: 'FILTER', equal: 'PASS' }],
          },
          ops: [{ op: 'max', field: 'score' }],
        },
      ],
    })
  })

  it('- drops colors and names the new cuts do not match, and all of it for another track', () => {
    expect(
      trackColorSetting(sge, { trackId: 'sge', stat: 'mean', cuts: [0, 1] })
        .encoding.color?.scale,
    ).toEqual({
      type: 'threshold',
      domain: ['0', '1'],
      range: undefined,
      names: undefined,
    })
    expect(
      trackColorSetting(sge, { trackId: 'phyloP', stat: 'count' }),
    ).toEqual({
      encoding: { color: { field: 'count' } },
      transform: [
        { type: 'lookup', from: { trackId: 'phyloP' }, ops: [{ op: 'count' }] },
      ],
    })
  })
})
