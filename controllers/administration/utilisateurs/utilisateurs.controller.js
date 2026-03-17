const express = require("express")
const RESPONSE_CODES = require("../../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../../constants/RESPONSE_STATUS")
const Validation = require("../../../class/Validation")
const Utilisateurs = require("../../../models/Utilisateurs")
const { Op } = require("sequelize")
const md5 = require('md5')
const bcrypt = require("bcrypt")
const Profil = require("../../../models/Profil")
const UtilisateurUpload = require("../../../class/uploads/UtilisateurUpload")
const IMAGES_DESTINATIONS = require("../../../constants/IMAGES_DESTINATIONS")
const Utilisateur_roles = require("../../../models/Utilisateur_roles")
const Roles = require("../../../models/Roles")
const Profil_roles = require("../../../models/Profil_roles")
const Proprietaire = require("../../../models/Proprietaire")
// const redis = require("../../../utils/redis")



/**
 * fonction  Permet de creer un utilisateur
 * @date  07/11/2025
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Albert <albertnshimirimana241@gmail.com>
 */
const createUtilisateur = async (req, res) => {
  try {
    const { USERNAME, ID_PROFIL,ID_PROPRIETAIRE, TELEPHONE, EMAIL, NOM, PRENOM, MATRICULE } = req.body
    const files = req.files || {};
    const { IMAGE } = files;
    const data = { ...req.body, ...req.files };
    const validation = new Validation(data, {
      USERNAME: {
        required: true,
        length: [1, 30],
        alpha: true
      },
      ID_PROFIL: {
        required: true,
        number: true,
        exists: "profil,ID_PROFIL"
      },
      ID_PROPRIETAIRE: {
        required: true,
        exists: "proprietaire,ID_PROPRIETAIRE"
      },
      TELEPHONE: {
        required: true,
        length: [1, 8],
        number: true,
        unique: "utilisateurs,TELEPHONE",
      },
      EMAIL: {
        required: true,
        length: [1, 50],
        alpha: true,
        email: true,
        unique: "utilisateurs,EMAIL",
      },
      NOM: {
        required: true,
        length: [1, 50],
        alpha: true
      },
      PRENOM: {
        required: true,
        length: [1, 50],
        alpha: true
      },
      MATRICULE: {
        required: true,
        length: [1, 50],
        alpha: true
      },
      IMAGE: {
        // required: true,
        image: 4000000
      }
    },

      {
        USERNAME: {
          required: "Ce champ est obligatoire",
          length: "Le nom d'utilisateur ne doit pas depasser max(30 caracteres)",
          alpha: "Le nom d'utilisateur est invalide"
        },

        ID_PROFIL: {
          required: "Ce champ est obligatoire",
          number: "Ce champ  doit avoir  un nombre vailde",
          exists: "le profile n'existe pas"
        },

        ID_PROPRIETAIRE: {
          required: "Ce champ est obligatoire",
          exists: "le profile n'existe pas"
        },
        TELEPHONE: {
          required: "Ce champ est obligatoire",
          length: "Le numero de telephone ne doit pas depasser max(8 chiffres)",
          number: "Le numero de telephone doit etre un nombre",
          unique: "Le numero de telephone doit etre unique",
        },
        EMAIL: {
          required: "Ce champ est obligatoire",
          length: "L'email ne doit pas depasser max(50 caracteres)",
          alpha: "L'email est invalide",
          email: "L'email n'existe pas",
          unique: "L'email doit etre unique",
        },
        NOM: {
          required: "Ce champ est obligatoire",
          length: "Le nom ne doit etre depasser max(50 carateres)",
          alpha: "Le nom est invalide"
        },
        PRENOM: {
          required: "Ce champ est obligatoire",
          length: "Le prenom ne doit etre depasser max(50 carateres)",
          alpha: "Le prenom est invalide"
        },
        MATRICULE: {
          required: "Ce champ est obligatoire",
          length: "Le numero matricule ne doit pas depasser max(50 caracteres)",
          alpha: "Le numero matricule est invalide"
        },
        IMAGE: {
          // required: "Ce champ est obligatoire",
          image: "L'image ne doit pas depasser 4Mo "
        }
      }
    )
    await validation.run()
    const isValid = await validation.isValidate()
    if (!isValid) {
      const errors = await validation.getErrors()
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Probleme de validation des donnees",
        result: errors
      })
    }

    let userimage = null;

    if (IMAGE) {
      const userUpload = new UtilisateurUpload();
      const { fileInfo } = await userUpload.upload(IMAGE, false);
      userimage = `${req.protocol}://${req.get("host")}${IMAGES_DESTINATIONS.utilisateurs}/${fileInfo.fileName}`;
    }

    const salt = await bcrypt.genSalt()
    const creptePswd = await bcrypt.hash(TELEPHONE, salt)

    const userimageValue = userimage === 'null' ? null : userimage;

    const user = await Utilisateurs.create({
      USERNAME,
      PASSWORD: creptePswd,
      IMAGE: userimageValue,
      ID_PROFIL,
      ID_PROPRIETAIRE,
      TELEPHONE,
      EMAIL,
      NOM,
      PRENOM,
      MATRICULE
    })
    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "L'utilisateur a bien ete cree avec succes",
      result: user
    })
  } catch (error) {
    console.log(error)
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    })
  }
}


/**
 * Permet pour la modification d'un utilisateur
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */
const updateUtil = async (req, res) => {

  try {
    const { ID_UTILISATEUR } = req.params;
    const { USERNAME, PASSWORD, ID_PROFIL,ID_PROPRIETAIRE, TELEPHONE, EMAIL, NOM, PRENOM, MATRICULE } = req.body
    const files = req.files || {};
    const { IMAGE } = files;
    // const usersObject = await Utilisateurs.findByPk(ID_UTILISATEUR, {
    //   attributes: ["IMAGE", "ID_UTILISATEUR"],
    // });
    // const user = usersObject.toJSON().IMAGE;


    const data = { ...req.body, ...req.files };
    const validation = new Validation(data, {
      USERNAME: {
        required: true,
        length: [1, 30],
        alpha: true
      },
      ID_PROFIL: {
        required: true,
        number: true,
        exists: "profil,ID_PROFIL"
      },
      ID_PROPRIETAIRE: {
        required: true,
        exists: "proprietaire,ID_PROPRIETAIRE"
      },
      TELEPHONE: {
        required: true,
        length: [1, 8],
        number: true,

      },
      EMAIL: {
        required: true,
        length: [1, 50],
        alpha: true,
        email: true,

      },
      NOM: {
        required: true,
        length: [1, 50],
        alpha: true
      },
      PRENOM: {
        required: true,
        length: [1, 50],
        alpha: true
      },
      MATRICULE: {
        required: true,
        length: [1, 50],
        alpha: true
      },

    }, {
      USERNAME: {
        required: "Ce champ est obligatoire",
        length: "Le nom d'utilisateur ne doit pas depasser max(30 caracteres)",
        alpha: "Le nom d'utilisateur est invalide"
      },

      ID_PROFIL: {
        required: "Ce champ est obligatoire",
        number: "Ce champ  doit avoir  un nombre vailde",
        exists: "le profile n'existe pas"
      },

      ID_PROPRIETAIRE: {
        required: "Ce champ est obligatoire",
        exists: "le proprietaire n'existe pas"
      },
      TELEPHONE: {
        required: "Ce champ est obligatoire",
        length: "Le numero de telephone ne doit pas depasser max(8 chiffres)",
        number: "Le numero de telephone doit etre un nombre",

      },
      EMAIL: {
        required: "Ce champ est obligatoire",
        length: "L'email ne doit pas depasser max(50 caracteres)",
        alpha: "L'email est invalide",
        email: "L'email n'existe pas",

      },
      NOM: {
        required: "Ce champ est obligatoire",
        length: "Le nom ne doit etre depasser max(50 carateres)",
        alpha: "Le nom est invalide"
      },
      PRENOM: {
        required: "Ce champ est obligatoire",
        length: "Le prenom ne doit etre depasser max(50 carateres)",
        alpha: "Le prenom est invalide"
      },
      MATRICULE: {
        required: "Ce champ est obligatoire",
        length: "Le numero matricule ne doit pas depasser max(50 caracteres)",
        alpha: "Le numero matricule est invalide"
      },


    })
    await validation.run()
    const isValid = await validation.isValidate()
    if (!isValid) {
      const errors = await validation.getErrors()
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Probleme de validation des donnees",
        result: errors
      })
    }

 


    const usersObject = await Utilisateurs.findByPk(ID_UTILISATEUR, {
      attributes: ["IMAGE", "ID_UTILISATEUR"],
    });

    let userImge = null;


    if (usersObject) {
      const user = usersObject.toJSON();

      if (IMAGE) {
        const usersUpload = new UtilisateurUpload();
        const { fileInfo } = await usersUpload.upload(IMAGE, false);
        userImge = `${req.protocol}://${req.get("host")}${IMAGES_DESTINATIONS.utilisateurs}/${fileInfo.fileName}`;
      }

      await Utilisateurs.update(
        {
          USERNAME,
          TELEPHONE,
          EMAIL,
          NOM,
          PRENOM,
          MATRICULE,
          ID_PROFIL,
          ID_PROPRIETAIRE,
          IMAGE: userImge || user.IMAGE,
        },
        {
          where: { ID_UTILISATEUR: ID_UTILISATEUR }
        }
      );
    }

    const informationUser = await Utilisateurs.findOne({
      where: { ID_UTILISATEUR: ID_UTILISATEUR },
      attributes: ['ID_UTILISATEUR', 'USERNAME', 'EMAIL', 'IMAGE', 'NOM', 'PRENOM'],
      include: [
        {
          model: Profil,
          as: "PROFIL",
          attributes: ["ID_PROFIL", "DESCRIPTION"],
          required: true,
          include: [
            {
              model: Profil_roles,
              attributes: ["ID_ROLE", "CAN_READ", "CAN_WRITE"],
              as: "profil_roles",
              required: false,
            }
          ]
        },
        {
          model:Proprietaire,
          as:'proprietaire',
          required:true,
        }
      ]

    })
    const informationUser_json = informationUser.toJSON()

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "L'utilisateur a modifie avec succes",
      result: informationUser_json
    });

  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }

};

/**
 * Permet de lister les profiles
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */
const profileliste = async (req, res) => {
  try {
    const profile = await Profil.findAll({
      attributes: ['ID_PROFIL', 'DESCRIPTION']
    })

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "Listes des profiles",
      result: profile
    })

  } catch (error) {
    console.log(error)
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    })
  }
}

/**
 * Permet d'activer et desactivee'
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */


const change_status = async (req, res) => {
  try {
    const { ID_UTILISATEUR } = req.params;
    const UtiObject = await Utilisateurs.findByPk(ID_UTILISATEUR, {
      attributes: ["ID_UTILISATEUR", "IS_ACTIF"],
    });
    const user = UtiObject.toJSON();
    let IS_ACTIF = 1;
    if (user.IS_ACTIF) {
      IS_ACTIF = 0;
    } else {
      IS_ACTIF = 1;
    }

    await Utilisateurs.update(
      { IS_ACTIF: IS_ACTIF },
      {
        where: { ID_UTILISATEUR: ID_UTILISATEUR },
      }
    );
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "succès",
    });
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * Permet d'afficher un utilisateur
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */


const findAll = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search, profil, Utilisateurstatut } = req.query;
 
    // Définition des valeurs par défaut pour le tri
    const defaultSortField = "utilisateurs.DATE_INSERTION"
    const defaultSortDirection = "DESC"
    const sortColumns = {
      utilisateurs: {
        as: "utilisateurs",
        fields: {
          NOM: "NOM",
          PRENOM: "PRENOM",
          MATRICULE: "MATRICULE",
          EMAIL: "EMAIL",
          TELEPHONE: "TELEPHONE",
          USERNAME: "USERNAME",
        }
      },
      profil: {
        as: "PROFIL",
        fields: {
          DESCRIPTION: "DESCRIPTION"
        }
      },
    };

    var orderColumn, orderDirection;
    var sortModel;

    // Déterminer la colonne et le modèle pour le tri
    if (sortField) {
      for (let key in sortColumns) {
        if (sortColumns[key].fields.hasOwnProperty(sortField)) {
          sortModel = {
            model: key,
            as: sortColumns[key].as
          };
          orderColumn = sortColumns[key].fields[sortField];
          break;
        }
      }
    }
  
    if (!orderColumn || !sortModel) {
      orderColumn = defaultSortField
      sortModel = {
          model: 'utilisateurs',
          as: sortColumns.utilisateurs.as
      }
  }
  
      // ordering
      if (sortOrder == 1) {
        orderDirection = 'ASC'
    } else if (sortOrder == -1) {
        orderDirection = 'DESC'
    } else {
        orderDirection = defaultSortDirection
    }


    // Gestion des filtres de recherche
    const globalSearchColumns = [
      "NOM",
      "PRENOM",
      "MATRICULE",
      "EMAIL",
      "TELEPHONE",
      "USERNAME",
      "$profil.DESCRIPTION$",
    ];
    var globalSearchWhereLike = {};
    var profilinfo = {};
    var statutInfo = {};

    if (profil) {
      profilinfo = { ID_PROFIL: profil };
    }

    if (Utilisateurstatut) {
      var IS_ACTIF = Utilisateurstatut == 1 ? 1 : 0;
      statutInfo = { IS_ACTIF: IS_ACTIF };
    }

    if (search && search.trim() !== "") {
      const searchWildCard = {};
      globalSearchColumns.forEach(column => {
        searchWildCard[column] = {
          [Op.substring]: search
        };
      });
      globalSearchWhereLike = {
        [Op.or]: searchWildCard
      };
    }

    // Exécuter la requête Sequelize
    const result = await Utilisateurs.findAndCountAll({
      limit: parseInt(rows),
      offset: parseInt(first),
      order: [
          [sortModel, orderColumn, orderDirection]
      ],
      where: {
        ...globalSearchWhereLike,
        ...profilinfo,
        ...statutInfo
      },
      include:[
        {
        model: Profil,
        as: "PROFIL",
        required: false,
        attributes: ["ID_PROFIL", "DESCRIPTION"]
      },
      {
        model: Proprietaire,
        as: 'proprietaire',
        required: false,
      }
      ] 
    });
    // Retourner les résultats au client
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des utilisateurs",
      result: {
        data: result.rows,
        totalRecords: result.count
      }
    });

  } catch (error) {
    console.error("❌ Erreur dans findAll:", error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};






/**
 * Permet pour la suppressiuon d'un utilisateur
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */
const deleteItems = async (req, res) => {
  try {
    const { ids } = req.body
    const itemsIds = JSON.parse(ids)
    await Utilisateurs.destroy({
      where: {
        ID_UTILISATEUR: {
          [Op.in]: itemsIds
        }
      }
    })
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les elements ont ete supprimer avec success",
    })
  } catch (error) {
    console.log(error)
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    })
  }
}

const findOneUtilisateur = async (req, res) => {
  try {
    const { ID_UTILISATEUR } = req.params;
    const utilisateur = await Utilisateurs.findOne({
      where: {
        ID_UTILISATEUR,
      },
      include: [{
        model: Profil,
        as: "PROFIL",
        attributes: ["ID_PROFIL", "DESCRIPTION"],
        required: false,
      },
      {
        model: Proprietaire,
        as: 'proprietaire',
        required: false,
      },
    
      {
        model: Utilisateur_roles,
        as: "utilisateur_roles",
        required: false,
        attributes: ["ID_PROFIL_ROLE", "ID_ROLE", "CAN_READ", "CAN_WRITE"],
        include: {
          model: Roles,
          as: "role",
          required: false,
          attributes: ["ID_ROLE", "ROLE"],
        },
      },
      ],
      order: [
        [{ model: Utilisateur_roles, as: "utilisateur_roles" }, "ID_ROLE", "ASC"]
      ]
    });
    if (utilisateur) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "L'utilisateur  trouvee",
        result: utilisateur,
      });
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "L'utilisateur non trouve",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * Permet de modifier le mot de passe
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leohab<leohab@inoviatech.com>
 * @date 16/03/2025
 */
const changePWD = async (req, res) => {
  try {

    // const { USERS_ID } = req.params;
    const { oldPwd, newPwd, confirmPwd } = req.body;
    const validation = new Validation(
      req.body,
      {
        oldPwd:
        {
          length: [4, 16],
          required: true,
        },
        newPwd:
        {
          length: [4, 16],
          required: true,
        },
        confirmPwd:
        {
          length: [4, 16],
          required: true,
        },
      },
      {
        oldPwd:
        {
          required: "Le mot de passe est obligatoire",
        },
        newPwd:
        {
          required: "Le mot de passe est obligatoire",
        },
        confirmPwd:
        {
          required: "Le mot de passe est obligatoire",
        },

      }
    );
    await validation.run();
    const isValid = await validation.isValidate()
    const errors = await validation.getErrors()
    if (!isValid) {
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Probleme de validation des donnees",
        result: errors
      })
    }
    const userObject = await Utilisateurs.findOne({
      where: { ID_UTILISATEUR: req.userId },
      attributes: ['ID_UTILISATEUR', 'PASSWORD', 'EMAIL'],
    })
    const user = userObject.toJSON()
    const validPassword = await bcrypt.compare(oldPwd, user.PASSWORD)
    if (validPassword) {
      if (newPwd == confirmPwd) {
        const salt = await bcrypt.genSalt()
        const PASSWORD = await bcrypt.hash(newPwd, salt)
        await Utilisateurs.update(
          {
            PASSWORD
          },
          {
            where: {
              ID_UTILISATEUR: req.userId
            },
          }
        );

        res.status(RESPONSE_CODES.CREATED).json({
          statusCode: RESPONSE_CODES.CREATED,
          httpStatus: RESPONSE_STATUS.CREATED,
          message: "Vous êtes connecté avec succès",
          result: {
            user
          }
        })

      } else {

        validation.setError('main', 'Deux mot de passe ne sont pas identiques')
        const errors = await validation.getErrors()
        res.status(RESPONSE_CODES.BAD_REQUEST).json({
          statusCode: RESPONSE_CODES.BAD_REQUEST,
          httpStatus: RESPONSE_STATUS.BAD_REQUEST,
          message: "Deux mot de passe ne sont pas identiques",
          result: errors
        })

      }
    } else {
      validation.setError('main', 'Ancien Mot de passe incorrect')
      const errors = await validation.getErrors()
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Ancien Mot de passe incorrect",
        result: errors
      })
    }

  } catch (error) {
    console.log(error)
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    })
  }
}

/**
 * Permet de recuperer les droits de l'utilisateur
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leohab<leohab@inoviatech.com>
 * @date 16/03/2025
 */

const findAllRoleByIdUtil = async (req, res) => {
  try {
    const { ID_UTILISATEUR } = req.params
    const role_user = await Utilisateur_roles.findAll({
      attributes: ["ID_UTILISATEUR", "ID_ROLE", "CAN_READ", "CAN_WRITE"],
      order: [["ID_ROLE", "ASC"]],
      where: {
        ID_UTILISATEUR,
      },
      include: [
        {
          model: Roles,
          as: "role",
          required: false,
          attributes: ["ID_ROLE", "ROLE"],
        },
      ],
    });
    if (role_user) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Utilisateur trouve",
        result: role_user,
      });
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Utilisateur non trouve",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};
module.exports = {
  createUtilisateur,
  findAll,
  deleteItems,
  findOneUtilisateur,
  updateUtil,
  profileliste,
  change_status,
  findAllRoleByIdUtil,
  changePWD
}