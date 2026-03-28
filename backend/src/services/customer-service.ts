import {
  FollowUpStatus,
  FollowUpType,
  Prisma,
  StageImpact
} from "@prisma/client";

import { prisma } from "../lib/prisma";

const currentMonthStart = (): Date => {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

const endOfMonth = (): Date => {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
};

function monthLabel(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function isoDate(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

function toCustomerSummary(customer: {
  id: string;
  name: string;
  industry: string | null;
  contactName: string | null;
  contactPhone: string | null;
  stage: string | null;
  createdAt: Date;
  owner: {
    id: string;
    name: string;
    role: string;
  };
  followUps: Array<{
    id: string;
    customerId: string;
    type: FollowUpType;
    status: FollowUpStatus;
    stageImpact: StageImpact;
    followUpTime: Date;
    content: string;
    resultSummary: string | null;
    nextFollowUpTime: Date | null;
    createdAt: Date;
    salesperson: {
      id: string;
      name: string;
      role: string;
    };
  }>;
  _count: {
    followUps: number;
  };
}) {
  const latestFollowUp = customer.followUps[0] ?? null;
  const nextFollowUpTime = latestFollowUp?.nextFollowUpTime ?? null;
  const overdueCount = customer.followUps.filter(
    (item) => item.nextFollowUpTime && item.nextFollowUpTime < new Date()
  ).length;

  return {
    id: customer.id,
    name: customer.name,
    industry: customer.industry,
    contactName: customer.contactName,
    contactPhone: customer.contactPhone,
    stage: customer.stage,
    createdAt: customer.createdAt.toISOString(),
    owner: customer.owner,
    latestFollowUp: latestFollowUp
      ? {
          ...latestFollowUp,
          followUpTime: latestFollowUp.followUpTime.toISOString(),
          nextFollowUpTime: isoDate(latestFollowUp.nextFollowUpTime),
          createdAt: latestFollowUp.createdAt.toISOString()
        }
      : null,
    nextFollowUpTime: isoDate(nextFollowUpTime),
    followUpCount: customer._count.followUps,
    overdueCount
  };
}

function hasFulfilledCommitment(
  source: {
    customerId: string;
    salespersonId: string;
    nextFollowUpTime: Date | null;
  },
  timeline: Array<{
    customerId: string;
    salespersonId: string;
    followUpTime: Date;
  }>
) {
  const nextFollowUpTime = source.nextFollowUpTime;

  if (!nextFollowUpTime) {
    return false;
  }

  return timeline.some(
    (candidate) =>
      candidate.customerId === source.customerId &&
      candidate.salespersonId === source.salespersonId &&
      candidate.followUpTime >= nextFollowUpTime
  );
}

export async function listCustomers() {
  const customers = await prisma.customer.findMany({
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          role: true
        }
      },
      followUps: {
        orderBy: {
          followUpTime: "desc"
        },
        take: 1,
        include: {
          salesperson: {
            select: {
              id: true,
              name: true,
              role: true
            }
          }
        }
      },
      _count: {
        select: {
          followUps: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return customers.map(toCustomerSummary);
}

export async function createCustomer(input: {
  name: string;
  industry?: string | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  address?: string | null;
  ownerId: string;
  stage?: string | null;
}) {
  const customer = await prisma.customer.create({
    data: {
      name: input.name,
      industry: input.industry ?? null,
      contactName: input.contactName ?? null,
      contactPhone: input.contactPhone ?? null,
      contactEmail: input.contactEmail ?? null,
      address: input.address ?? null,
      ownerId: input.ownerId,
      stage: input.stage ?? null
    },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          role: true
        }
      },
      followUps: {
        orderBy: {
          followUpTime: "desc"
        },
        take: 1,
        include: {
          salesperson: {
            select: {
              id: true,
              name: true,
              role: true
            }
          }
        }
      },
      _count: {
        select: {
          followUps: true
        }
      }
    }
  });

  return toCustomerSummary(customer);
}

export async function getCustomerDetail(customerId: string) {
  const [customer, monthlyFollowUps, stageAdvancements, dueCommitments, timeline] =
    await Promise.all([
      prisma.customer.findUnique({
        where: {
          id: customerId
        },
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              role: true
            }
          },
          followUps: {
            orderBy: {
              followUpTime: "desc"
            },
            take: 1,
            include: {
              salesperson: {
                select: {
                  id: true,
                  name: true,
                  role: true
                }
              }
            }
          },
          _count: {
            select: {
              followUps: true
            }
          }
        }
      }),
      prisma.followUp.count({
        where: {
          customerId,
          followUpTime: {
            gte: currentMonthStart(),
            lte: endOfMonth()
          }
        }
      }),
      prisma.followUp.count({
        where: {
          customerId,
          stageImpact: "ADVANCED"
        }
      }),
      prisma.followUp.findMany({
        where: {
          customerId,
          nextFollowUpTime: {
            not: null
          }
        }
      }),
      prisma.followUp.findMany({
        where: {
          customerId
        },
        orderBy: {
          followUpTime: "asc"
        }
      })
    ]);

  if (!customer) {
    return null;
  }

  const summary = toCustomerSummary(customer);
  const fulfilledCommitments = dueCommitments.filter((item) =>
    hasFulfilledCommitment(item, timeline)
  ).length;

  return {
    ...summary,
    contactEmail: customer.contactEmail,
    address: customer.address,
    stats: {
      monthlyFollowUps,
      stageAdvancements,
      dueCommitments: dueCommitments.length,
      fulfilledCommitments
    }
  };
}

export async function getCustomerFollowUps(
  customerId: string,
  options: {
    page: number;
    pageSize: number;
    type?: FollowUpType;
    status?: FollowUpStatus;
    search?: string;
  }
) {
  const where: Prisma.FollowUpWhereInput = {
    customerId
  };

  if (options.type) {
    where.type = options.type;
  }

  if (options.status) {
    where.status = options.status;
  }

  if (options.search) {
    where.OR = [
      {
        content: {
          contains: options.search,
          mode: "insensitive"
        }
      },
      {
        resultSummary: {
          contains: options.search,
          mode: "insensitive"
        }
      }
    ];
  }

  const [total, items] = await Promise.all([
    prisma.followUp.count({ where }),
    prisma.followUp.findMany({
      where,
      include: {
        salesperson: {
          select: {
            id: true,
            name: true,
            role: true
          }
        }
      },
      orderBy: {
        followUpTime: "desc"
      },
      skip: (options.page - 1) * options.pageSize,
      take: options.pageSize
    })
  ]);

  return {
    items: items.map((item) => ({
      ...item,
      followUpTime: item.followUpTime.toISOString(),
      nextFollowUpTime: isoDate(item.nextFollowUpTime),
      createdAt: item.createdAt.toISOString()
    })),
    page: options.page,
    pageSize: options.pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / options.pageSize))
  };
}

export async function createFollowUp(
  customerId: string,
  input: {
    type: FollowUpType;
    status: FollowUpStatus;
    stageImpact: StageImpact;
    followUpTime: Date;
    content: string;
    resultSummary?: string | null;
    nextFollowUpTime?: Date | null;
    salespersonId: string;
  }
) {
  const created = await prisma.followUp.create({
    data: {
      customerId,
      type: input.type,
      status: input.status,
      stageImpact: input.stageImpact,
      followUpTime: input.followUpTime,
      content: input.content,
      resultSummary: input.resultSummary ?? null,
      nextFollowUpTime: input.nextFollowUpTime ?? null,
      salespersonId: input.salespersonId
    },
    include: {
      salesperson: {
        select: {
          id: true,
          name: true,
          role: true
        }
      }
    }
  });

  return {
    ...created,
    followUpTime: created.followUpTime.toISOString(),
    nextFollowUpTime: isoDate(created.nextFollowUpTime),
    createdAt: created.createdAt.toISOString()
  };
}

export async function getAnalyticsOverview() {
  const [salespeople, customers, followUps] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        role: true
      },
      where: {
        role: {
          in: ["SALES", "MANAGER"]
        }
      },
      orderBy: {
        createdAt: "asc"
      }
    }),
    prisma.customer.findMany({
      select: {
        id: true,
        ownerId: true,
        name: true
      }
    }),
    prisma.followUp.findMany({
      include: {
        salesperson: {
          select: {
            id: true,
            name: true,
            role: true
          }
        },
        customer: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        followUpTime: "asc"
      }
    })
  ]);

  const monthStart = currentMonthStart();
  const monthlyFollowUps = followUps.filter((item) => item.followUpTime >= monthStart);
  const coveredCustomers = new Set(monthlyFollowUps.map((item) => item.customerId));
  const actionableItems = followUps.filter((item) => item.nextFollowUpTime);
  const fulfilledCount = actionableItems.filter((item) =>
    hasFulfilledCommitment(item, followUps)
  ).length;
  const overdueCount = actionableItems.filter(
    (item) =>
      item.nextFollowUpTime &&
      item.nextFollowUpTime < new Date() &&
      !hasFulfilledCommitment(item, followUps)
  ).length;

  const leaderboard = salespeople.map((salesperson) => {
    const ownedCustomerIds = new Set(
      customers
        .filter((customer) => customer.ownerId === salesperson.id)
        .map((customer) => customer.id)
    );

    const salespersonMonthly = monthlyFollowUps.filter(
      (item) => item.salespersonId === salesperson.id
    );
    const salespersonCoverage = new Set(
      salespersonMonthly.map((item) => item.customerId)
    ).size;
    const salespersonOverdue = actionableItems.filter(
      (item) =>
        item.salespersonId === salesperson.id &&
        item.nextFollowUpTime &&
        item.nextFollowUpTime < new Date() &&
        !hasFulfilledCommitment(item, followUps)
    ).length;

    return {
      salespersonId: salesperson.id,
      salespersonName: salesperson.name,
      totalActivities: salespersonMonthly.length,
      coverageRate: ownedCustomerIds.size
        ? salespersonCoverage / ownedCustomerIds.size
        : 0,
      stageAdvancements: salespersonMonthly.filter(
        (item) => item.stageImpact === "ADVANCED"
      ).length,
      overdueCount: salespersonOverdue
    };
  });

  const upcoming = followUps
    .filter((item) => item.nextFollowUpTime)
    .sort((left, right) => {
      const leftTime = left.nextFollowUpTime?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const rightTime = right.nextFollowUpTime?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return leftTime - rightTime;
    })
    .slice(0, 6)
    .map((item) => ({
      followUpId: item.id,
      customerId: item.customer.id,
      customerName: item.customer.name,
      salespersonName: item.salesperson.name,
      nextFollowUpTime: item.nextFollowUpTime!.toISOString(),
      status: item.status,
      type: item.type
    }));

  return {
    monthLabel: monthLabel(),
    salespeople,
    summary: {
      totalActivities: monthlyFollowUps.length,
      customerCoverageRate: customers.length
        ? coveredCustomers.size / customers.length
        : 0,
      commitmentFulfillmentRate: actionableItems.length
        ? fulfilledCount / actionableItems.length
        : 0,
      stageAdvancementCount: monthlyFollowUps.filter(
        (item) => item.stageImpact === "ADVANCED"
      ).length,
      overdueCount
    },
    leaderboard: leaderboard
      .sort((left, right) => right.totalActivities - left.totalActivities)
      .slice(0, 10),
    upcoming
  };
}
