import { Model, DataTypes, Sequelize } from 'sequelize';

class AuditLog extends Model {
  public id!: number;
  public adminId?: number | null;
  public modelName?: string | null;
  public action?: string | null;
  public previousData?: object | null;
  public newData?: object | null;
  public route?: string | null;
  public method?: string | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  static associate(models: any) {
    AuditLog.belongsTo(models.Admin, { foreignKey: 'adminId', as: 'admin' });
  }
}

export default (sequelize: Sequelize) => {
  AuditLog.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    adminId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'admins',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    modelName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    action: {
      type: DataTypes.STRING,
      allowNull: true, // 'create', 'update', or 'delete'
    },
    previousData: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    newData: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    route: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    method: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  }, {
    sequelize,
    modelName: 'AuditLog',
    tableName: 'audit_logs',
    timestamps: true,
  });

  return AuditLog;
};
