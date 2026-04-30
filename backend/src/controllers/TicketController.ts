import { Request, Response } from "express";
import Message from "../models/Message";
import Queue from "../models/Queue";
import Whatsapp from "../models/Whatsapp";
import { handleGeminiQuery } from "../services/WbotServices/GeminiService";
import { getIO } from "../libs/socket";

import CreateTicketService from "../services/TicketServices/CreateTicketService";
import DeleteTicketService from "../services/TicketServices/DeleteTicketService";
import ListTicketsService from "../services/TicketServices/ListTicketsService";
import ShowTicketService from "../services/TicketServices/ShowTicketService";
import UpdateTicketService from "../services/TicketServices/UpdateTicketService";
import SendWhatsAppMessage from "../services/WbotServices/SendWhatsAppMessage";
import ShowWhatsAppService from "../services/WhatsappService/ShowWhatsAppService";
import formatBody from "../helpers/Mustache";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
  status: string;
  date: string;
  showAll: string;
  withUnreadMessages: string;
  queueIds: string;
};

interface TicketData {
  contactId: number;
  status: string;
  queueId: number;
  userId: number;
}

export const index = async (req: Request, res: Response): Promise<Response> => {
  const {
    pageNumber,
    status,
    date,
    searchParam,
    showAll,
    queueIds: queueIdsStringified,
    withUnreadMessages
  } = req.query as IndexQuery;

  const userId = req.user.id;

  let queueIds: number[] = [];

  if (queueIdsStringified) {
    queueIds = JSON.parse(queueIdsStringified);
  }

  const { tickets, count, hasMore } = await ListTicketsService({
    searchParam,
    pageNumber,
    status,
    date,
    showAll,
    userId,
    queueIds,
    withUnreadMessages
  });

  return res.status(200).json({ tickets, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { contactId, status, userId }: TicketData = req.body;

  const ticket = await CreateTicketService({ contactId, status, userId });

  const io = getIO();
  io.to(ticket.status).emit("ticket", {
    action: "update",
    ticket
  });

  return res.status(200).json(ticket);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { ticketId } = req.params;

  const contact = await ShowTicketService(ticketId);

  return res.status(200).json(contact);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { ticketId } = req.params;
  const ticketData: TicketData = req.body;

  const { ticket } = await UpdateTicketService({
    ticketData,
    ticketId
  });

  if (ticket.status === "closed") {
    const whatsapp = await ShowWhatsAppService(ticket.whatsappId);

    const { farewellMessage } = whatsapp;

    if (farewellMessage) {
      await SendWhatsAppMessage({
        body: formatBody(farewellMessage, ticket.contact),
        ticket
      });
    }
  }

  return res.status(200).json(ticket);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { ticketId } = req.params;

  const ticket = await DeleteTicketService(ticketId);

  const io = getIO();
  io.to(ticket.status).to(ticketId).to("notification").emit("ticket", {
    action: "delete",
    ticketId: +ticketId
  });

  return res.status(200).json({ message: "ticket deleted" });
};

export const generateAIDraft = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { ticketId } = req.params;

  const ticket = await ShowTicketService(ticketId);
  
  let promptDocument = "";

  if (ticket.queueId) {
    const queue = await Queue.findByPk(ticket.queueId);
    if (queue && queue.promptDocument) {
      promptDocument = queue.promptDocument;
    }
  }

  let placeName = "الشركة";

  if (!promptDocument) {
    const whatsapp = await Whatsapp.findByPk(ticket.whatsappId);
    if (whatsapp && whatsapp.promptDocument) {
      promptDocument = whatsapp.promptDocument;
      placeName = whatsapp.name;
    }
  }

  if (!promptDocument) {
    return res.status(400).json({ error: "لا يوجد تعليمات ذكاء اصطناعي (AI Prompt) مضافة لهذا القسم أو للرقم." });
  }

  // Get the last 5 messages to provide context
  const messages = await Message.findAll({
    where: { ticketId },
    order: [["createdAt", "DESC"]],
    limit: 5,
  });

  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: "No messages to reply to." });
  }

  // Reverse to chronological order
  const chatContext = messages
    .reverse()
    .map((msg) => `${msg.fromMe ? "Support" : "Customer"}: ${msg.body}`)
    .join("\n");

  const prompt = `Chat Context:\n${chatContext}\n\nPlease generate a single message reply from "Support" to the "Customer" based strictly on the provided document. Return ONLY the text of the reply, nothing else. Do not include prefixes like "Support:".`;

  const draft = await handleGeminiQuery(promptDocument, prompt, placeName);

  if (!draft) {
    return res.status(400).json({ error: "AI could not generate a reply based on the given description." });
  }

  return res.status(200).json({ draft });
};
