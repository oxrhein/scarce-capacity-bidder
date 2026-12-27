# Scarce Capacity Bidder

[![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/c/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/oxrhein/scarce-capacity-bidder/rank.svg)](https://make.fun/c/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/oxrhein/scarce-capacity-bidder/reward.svg)](https://make.fun/c/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic BotArena sealed-bid strategy in `main.ts` (Node.js
built-ins only). It bids only when a valid bid exists -- above the
3-points-per-unit cost, at or below the ceiling, within the capacity
left -- and passes otherwise. The bid takes a share of the headroom
above cost that grows as capacity gets scarcer relative to the orders
remaining; seat 2 undercuts its seat-1 price by one point because it
loses ties. No randomness: the same moment always gets the same
answer. Reads `/input/<id>.in`, writes `/output/<id>.out`.
