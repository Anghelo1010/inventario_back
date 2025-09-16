const db = require('../db');

const Hardware = {
  /**
   * Finds all equipment from the 'equipo' table, with dynamic filtering.
   * @param {object} filters - An object for filtering, e.g., { marca: 'Dell', estado: 'Activo' }
   */
  async findAll(filters = {}) {
    let baseQuery = `
      SELECT e.*, t.tipo as tipo_equipo 
      FROM equipo e 
      JOIN tipo_equipo t ON e.tipo_equipo_id_tipo = t.id_tipo
    `;
    const filterClauses = [];
    const queryParams = [];

    // Whitelist now includes all new filterable fields
    const allowedFilters = {
      marca: 'e.marca',
      estado: 'e.estado',
      tipo_equipo_id_tipo: 'e.tipo_equipo_id_tipo',
      fecha_mantenimiento: 'e.fecha_mantenimiento::date', // Compares just the date part
      version_SO: 'e.version_SO',
      responsable: 'e.responsable',
      department_id: 'e.department_id',
    };

    let paramIndex = 1;
    for (const key in filters) {
      if (allowedFilters[key] && filters[key]) {
        filterClauses.push(`${allowedFilters[key]} = $${paramIndex++}`);
        queryParams.push(filters[key]);
      }
    }

    if (filterClauses.length > 0) {
      baseQuery += ' WHERE ' + filterClauses.join(' AND ');
    }
    baseQuery += ' ORDER BY e.id_hardware ASC';

    const { rows } = await db.query(baseQuery, queryParams);
    return rows;
  },

  async findById(id) {
    const { rows } = await db.query(
      `SELECT e.*, t.tipo as tipo_equipo 
       FROM equipo e 
       JOIN tipo_equipo t ON e.tipo_equipo_id_tipo = t.id_tipo 
       WHERE e.id_hardware = $1`,
      [id]
    );
    return rows[0];
  },

  async create(hardwareData) {
    const { marca, modelo, serie, fecha_mantenimiento, version_SO, responsable, costo, estado, tipo_equipo_id_tipo } = hardwareData;
    const { rows } = await db.query(
      `INSERT INTO equipo (marca, modelo, serie, fecha_mantenimiento, version_SO, responsable, costo, estado, tipo_equipo_id_tipo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [marca, modelo, serie, fecha_mantenimiento, version_SO, responsable, costo, estado, tipo_equipo_id_tipo]
    );
    return rows[0];
  },

  async update(id, hardwareData) {
    const { marca, modelo, serie, fecha_mantenimiento, version_SO, responsable, costo, estado, tipo_equipo_id_tipo } = hardwareData;
    const { rows } = await db.query(
      `UPDATE equipo SET marca = $1, modelo = $2, serie = $3, fecha_mantenimiento = $4, version_SO = $5, responsable = $6, costo = $7, estado = $8, tipo_equipo_id_tipo = $9
       WHERE id_hardware = $10
       RETURNING *`,
      [marca, modelo, serie, fecha_mantenimiento, version_SO, responsable, costo, estado, tipo_equipo_id_tipo, id]
    );
    return rows[0];
  },

  async delete(id) {
    const { rowCount } = await db.query('DELETE FROM equipo WHERE id_hardware = $1', [id]);
    return rowCount > 0;
  },

  /**
   * Fetches distinct values from the 'equipo' table for filterable columns.
   */
  async getFilterOptions() {
    const distinctQueries = [
      db.query('SELECT id_tipo, tipo FROM tipo_equipo ORDER BY tipo'), // <-- ADDED
      db.query('SELECT DISTINCT marca FROM equipo ORDER BY marca'),
      db.query('SELECT DISTINCT version_SO FROM equipo ORDER BY version_SO'),
      db.query('SELECT DISTINCT responsable FROM equipo ORDER BY responsable'),
      db.query('SELECT DISTINCT estado FROM equipo ORDER BY estado'),
    ];

    const [tiposRes, marcasRes, versionesRes, responsablesRes, estadosRes] = await Promise.all(distinctQueries);
    
    const flatten = (res) => res.rows.map(row => Object.values(row)[0]);

    return {
      tipos: tiposRes.rows, // <-- UPDATED (sends id and name)
      marcas: flatten(marcasRes),
      versiones_so: flatten(versionesRes),
      responsables: flatten(responsablesRes),
      estados: flatten(estadosRes),
    };
  }
};

module.exports = Hardware;