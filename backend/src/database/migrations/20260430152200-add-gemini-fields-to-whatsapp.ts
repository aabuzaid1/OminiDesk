import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return Promise.all([
      queryInterface.addColumn("Whatsapps", "useGemini", {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false
      }),
      queryInterface.addColumn("Whatsapps", "promptDocument", {
        type: DataTypes.TEXT,
        allowNull: true
      })
    ]);
  },

  down: (queryInterface: QueryInterface) => {
    return Promise.all([
      queryInterface.removeColumn("Whatsapps", "useGemini"),
      queryInterface.removeColumn("Whatsapps", "promptDocument")
    ]);
  }
};
