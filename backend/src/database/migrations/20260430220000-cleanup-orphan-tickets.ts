import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Delete messages belonging to orphaned tickets (whatsappId = NULL)
    await queryInterface.sequelize.query(`
      DELETE FROM "Messages"
      WHERE "ticketId" IN (
        SELECT id FROM "Tickets" WHERE "whatsappId" IS NULL
      )
    `);

    // Delete orphaned tickets that have no whatsapp connection
    await queryInterface.sequelize.query(`
      DELETE FROM "Tickets"
      WHERE "whatsappId" IS NULL
    `);
  },

  down: async (_queryInterface: QueryInterface) => {
    // Cannot recover deleted records - this is intentional cleanup
  }
};
