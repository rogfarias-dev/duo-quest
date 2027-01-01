import { useRef, useState } from "react";
import { MOCK_REWARDS } from "../data/mockRewards";
import type { NewReward, PlayerId, Redemption, Reward } from "../types";

export type RemoveRewardResult =
  | "removed"
  | "not_found"
  | "not_owner"
  | "pending_redemption";

const MIN_REWARD_COST = 5;
const MAX_REWARD_COST = 100;

function isValidReward(data: NewReward): boolean {
  const title = data.title.trim();
  return (
    title.length > 0 &&
    title.length <= 40 &&
    Number.isInteger(data.cost) &&
    data.cost >= MIN_REWARD_COST &&
    data.cost <= MAX_REWARD_COST
  );
}

/**
 * Estado local de prêmios e resgates.
 * O hook recebe os corações ganhos pelas missões; saldo e gastos são derivados.
 */
export function useRewards(
  heartsOf: (player: PlayerId) => number,
  includeMockData = true,
) {
  const initialRewards = includeMockData ? MOCK_REWARDS : [];
  const [rewards, setRewards] = useState<Reward[]>(initialRewards);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);

  // As refs permitem validar operações sequenciais antes do próximo render.
  const rewardsRef = useRef<Reward[]>(initialRewards);
  const redemptionsRef = useRef<Redemption[]>([]);
  const nextRewardId = useRef(
    Math.max(0, ...initialRewards.map((reward) => Number(reward.id))) + 1,
  );
  const nextRedemptionId = useRef(1);

  function addReward(data: NewReward, offeredBy: PlayerId): boolean {
    if (!isValidReward(data)) return false;

    const reward: Reward = {
      id: String(nextRewardId.current),
      title: data.title.trim(),
      cost: data.cost,
      icon: data.icon,
      offeredBy,
      active: true,
      createdAt: new Date().toISOString(),
    };

    nextRewardId.current += 1;
    const nextRewards = [reward, ...rewardsRef.current];
    rewardsRef.current = nextRewards;
    setRewards(nextRewards);
    return true;
  }

  /** Arquiva o prêmio para preservar os resgates antigos no histórico. */
  function removeReward(id: string, actor: PlayerId): RemoveRewardResult {
    const reward = rewardsRef.current.find((item) => item.id === id);
    if (!reward || !reward.active) return "not_found";
    if (reward.offeredBy !== actor) return "not_owner";

    const hasPending = redemptionsRef.current.some(
      (redemption) =>
        redemption.rewardId === id && redemption.status === "pendente",
    );
    if (hasPending) return "pending_redemption";

    const nextRewards = rewardsRef.current.map((item) =>
      item.id === id ? { ...item, active: false } : item,
    );
    rewardsRef.current = nextRewards;
    setRewards(nextRewards);
    return "removed";
  }

  /**
   * Resgate local atômico: valida dono, disponibilidade e saldo antes de
   * registrar o custo congelado no histórico.
   */
  function redeemReward(id: string, actor: PlayerId): boolean {
    const reward = rewardsRef.current.find((item) => item.id === id);
    if (!reward || !reward.active || reward.offeredBy === actor) return false;

    const spent = redemptionsRef.current
      .filter((redemption) => redemption.redeemedBy === actor)
      .reduce((total, redemption) => total + redemption.costPaid, 0);
    const balance = heartsOf(actor) - spent;
    if (balance < reward.cost) return false;

    const redemption: Redemption = {
      id: String(nextRedemptionId.current),
      rewardId: reward.id,
      redeemedBy: actor,
      costPaid: reward.cost,
      status: "pendente",
      createdAt: new Date().toISOString(),
      deliveredAt: null,
    };

    nextRedemptionId.current += 1;
    const nextRedemptions = [redemption, ...redemptionsRef.current];
    redemptionsRef.current = nextRedemptions;
    setRedemptions(nextRedemptions);
    return true;
  }

  /** Somente quem ofereceu o prêmio pode marcar o resgate como entregue. */
  function deliverRedemption(id: string, actor: PlayerId): boolean {
    const redemption = redemptionsRef.current.find((item) => item.id === id);
    if (!redemption || redemption.status !== "pendente") return false;

    const reward = rewardsRef.current.find(
      (item) => item.id === redemption.rewardId,
    );
    if (!reward || reward.offeredBy !== actor) return false;

    const deliveredAt = new Date().toISOString();
    const nextRedemptions = redemptionsRef.current.map((item) =>
      item.id === id
        ? { ...item, status: "entregue" as const, deliveredAt }
        : item,
    );
    redemptionsRef.current = nextRedemptions;
    setRedemptions(nextRedemptions);
    return true;
  }

  function spentOf(player: PlayerId): number {
    return redemptions
      .filter((redemption) => redemption.redeemedBy === player)
      .reduce((total, redemption) => total + redemption.costPaid, 0);
  }

  function balanceOf(player: PlayerId): number {
    return heartsOf(player) - spentOf(player);
  }

  /** Limpa os registros locais ao apagar os dados da conta de demonstração. */
  function clearRewards() {
    rewardsRef.current = [];
    redemptionsRef.current = [];
    setRewards([]);
    setRedemptions([]);
    nextRewardId.current = 1;
    nextRedemptionId.current = 1;
  }

  function hasPendingRedemption(rewardId: string): boolean {
    return redemptions.some(
      (redemption) =>
        redemption.rewardId === rewardId && redemption.status === "pendente",
    );
  }

  return {
    rewards,
    redemptions,
    addReward,
    removeReward,
    redeemReward,
    deliverRedemption,
    clearRewards,
    spentOf,
    balanceOf,
    hasPendingRedemption,
  };
}
